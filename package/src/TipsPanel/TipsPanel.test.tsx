import React, { useState } from 'react';
import { act } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { TipsPanel, type TipsPanelTip } from './TipsPanel';

const TIPS: TipsPanelTip[] = [
  {
    id: 'invite',
    title: 'Invite your team',
    description: 'Work on projects together.',
    actionLabel: 'Invite',
    doneLabel: 'Invite sent',
  },
  { id: 'search', title: 'Quick search', description: 'Jump anywhere.', actionLabel: 'Try it' },
  { id: 'pro', title: 'Ready for Pro?', actionLabel: 'See plans', primary: true },
];

function deferred() {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('TipsPanel', () => {
  it('renders a named section with a list of tips and a counter', () => {
    render(<TipsPanel tips={TIPS} />);
    expect(screen.getByRole('region', { name: 'Tips' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tips' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('0/3 done')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Invite' })).toHaveAccessibleDescription(
      'Invite your team'
    );
    expect(screen.getByRole('button', { name: 'See plans' })).toHaveAttribute(
      'data-variant',
      'filled'
    );
    expect(screen.getByRole('button', { name: 'Try it' })).toHaveAttribute(
      'data-variant',
      'default'
    );
  });

  it('turns a taken tip into its done mark and counts it', async () => {
    const onChange = jest.fn();
    const onAction = jest.fn();
    render(<TipsPanel tips={TIPS} onChange={onChange} onAction={onAction} />);
    await userEvent.click(screen.getByRole('button', { name: 'Invite' }));
    expect(onAction).toHaveBeenCalledWith(TIPS[0]);
    expect(onChange).toHaveBeenCalledWith(['invite']);
    expect(screen.queryByRole('button', { name: 'Invite' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Invite sent');
    expect(screen.getByText('1/3 done')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('data-done', 'true');
  });

  it('uses the default done label and the tip own action', async () => {
    const own = jest.fn();
    const panel = jest.fn();
    render(
      <TipsPanel
        tips={[{ ...TIPS[1], onAction: own }]}
        onAction={panel}
        labels={{ done: 'Got it' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Try it' }));
    expect(own).toHaveBeenCalledTimes(1);
    expect(panel).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Got it');
  });

  it('moves focus onto the done mark after a keyboard action', async () => {
    render(<TipsPanel tips={TIPS} />);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Invite' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('status')).toHaveFocus();
  });

  it('keeps the button busy while the action runs and marks the tip done when it resolves', async () => {
    const run = deferred();
    render(<TipsPanel tips={TIPS} onAction={() => run.promise} />);
    const button = screen.getByRole('button', { name: 'Invite' });
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('0/3 done')).toBeInTheDocument();
    await act(async () => {
      run.resolve();
      await run.promise;
    });
    expect(screen.getByRole('status')).toHaveTextContent('Invite sent');
    expect(screen.getByText('1/3 done')).toBeInTheDocument();
  });

  it('leaves the tip open with an error when the action rejects', async () => {
    const run = deferred();
    const onChange = jest.fn();
    render(<TipsPanel tips={TIPS} onAction={() => run.promise} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Invite' }));
    await act(async () => {
      run.reject(new Error('nope'));
      await run.promise.catch(() => undefined);
    });
    expect(screen.getByRole('alert')).toHaveTextContent('That did not work. Try again.');
    expect(screen.getByRole('button', { name: 'Invite' })).not.toHaveAttribute('aria-busy');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('starts from the tips marked done or from defaultDone', () => {
    const { unmount } = render(
      <TipsPanel tips={TIPS.map((tip) => (tip.id === 'pro' ? { ...tip, done: true } : tip))} />
    );
    expect(screen.getByText('1/3 done')).toBeInTheDocument();
    expect(screen.getByRole('status')).not.toHaveAttribute('data-fresh');
    unmount();
    render(<TipsPanel tips={TIPS} defaultDone={['invite', 'search']} />);
    expect(screen.getByText('2/3 done')).toBeInTheDocument();
  });

  it('keeps done tips that arrive after loading and the tips taken before', async () => {
    const { rerender } = render(<TipsPanel tips={[]} loading />);
    rerender(
      <TipsPanel tips={TIPS.map((tip) => (tip.id === 'pro' ? { ...tip, done: true } : tip))} />
    );
    expect(screen.getByText('1/3 done')).toBeInTheDocument();
    expect(screen.getByRole('status')).not.toHaveAttribute('data-fresh');
    await userEvent.click(screen.getByRole('button', { name: 'Invite' }));
    expect(screen.getByText('2/3 done')).toBeInTheDocument();
    rerender(
      <TipsPanel tips={TIPS.map((tip) => (tip.id !== 'invite' ? { ...tip, done: true } : tip))} />
    );
    expect(screen.getByText('3/3 done')).toBeInTheDocument();
  });

  it('plays the done pop only for tips taken in the panel', async () => {
    const { rerender } = render(<TipsPanel tips={TIPS} done={[]} />);
    rerender(<TipsPanel tips={TIPS} done={['search']} />);
    expect(screen.getByRole('status')).not.toHaveAttribute('data-fresh');
  });

  it('puts the failure line above the action so the button keeps its place', async () => {
    const run = deferred();
    render(<TipsPanel tips={TIPS} onAction={() => run.promise} />);
    const button = screen.getByRole('button', { name: 'Invite' });
    await userEvent.click(button);
    expect(button).toHaveAccessibleName('Invite');
    await act(async () => {
      run.reject(new Error('nope'));
      await run.promise.catch(() => undefined);
    });
    const alert = screen.getByRole('alert');
    expect(
      alert.compareDocumentPosition(screen.getByRole('button', { name: 'Invite' })) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('follows the controlled done ids', async () => {
    function Controlled() {
      const [done, setDone] = useState<string[]>(['search']);
      return (
        <>
          <TipsPanel tips={TIPS} done={done} onChange={setDone} />
          <button type="button" onClick={() => setDone([])}>
            reset
          </button>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByText('1/3 done')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'See plans' }));
    expect(screen.getByText('2/3 done')).toBeInTheDocument();
    expect(screen.getAllByRole('status')[1]).toHaveAttribute('data-fresh', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'reset' }));
    expect(screen.getByText('0/3 done')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try it' })).toBeInTheDocument();
  });

  it('shows Close only with onClose', async () => {
    const onClose = jest.fn();
    const { rerender } = render(<TipsPanel tips={TIPS} />);
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
    rerender(<TipsPanel tips={TIPS} onClose={onClose} labels={{ close: 'Dismiss' }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows loading, error and empty states without a counter', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<TipsPanel tips={TIPS} loading />);
    expect(screen.getByRole('group', { name: 'Loading tips' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    expect(screen.queryByText('0/3 done')).not.toBeInTheDocument();
    rerender(<TipsPanel tips={TIPS} error="Tips did not load." onRetry={onRetry} />);
    expect(screen.getByText('Tips did not load.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    rerender(<TipsPanel tips={[]} />);
    expect(screen.getByText('No tips right now')).toBeInTheDocument();
  });

  it('formats the counter through labels and locale', () => {
    render(
      <TipsPanel
        tips={TIPS}
        defaultDone={['invite']}
        locale="ar-EG"
        labels={{ title: 'Ideas', count: '{done} of {total}' }}
      />
    );
    expect(screen.getByRole('region', { name: 'Ideas' })).toBeInTheDocument();
    expect(screen.getByText('١ of ٣')).toBeInTheDocument();
  });
});
