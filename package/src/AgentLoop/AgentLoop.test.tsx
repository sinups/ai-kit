import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor, within } from '@testing-library/react';
import type { AgentLoopBack, AgentLoopStep, AgentLoopTarget } from './agent-loop';
import { AgentLoop } from './AgentLoop';

const STEPS: AgentLoopStep[] = [
  {
    id: 'plan',
    label: 'Plan',
    status: 'done',
    agent: 'Planner',
    model: 'Opus 5.5',
    summary: 'Split the coupon feature into 4 changes',
    durationMs: 66000,
    tokens: 15000,
    tools: [{ name: 'Linear' }, { name: 'Notion' }],
  },
  {
    id: 'build',
    label: 'Build',
    status: 'running',
    model: 'GPT-5.1 Codex',
    summary: 'Adding an error state',
    tokens: 104000,
    progress: 0.4,
  },
  { id: 'qa', label: 'QA', status: 'done', summary: '6 of 6 checks passed', tokens: 53000 },
  { id: 'review', label: 'Review' },
];

const LOOPS: AgentLoopBack[] = [
  {
    from: 'qa',
    to: 'build',
    count: 2,
    label: 'checks failed',
    reasons: ['Pay button overlaps the footer', 'Total is off by one cent'],
  },
  { from: 'review', to: 'build', count: 0, label: 'changes requested' },
];

function steps() {
  return screen
    .getAllByRole('button')
    .filter((button) => /Step \d of/.test(button.getAttribute('aria-label') ?? ''));
}

describe('AgentLoop', () => {
  it('shows the header with the iteration, the totals and the run status', () => {
    render(
      <AgentLoop
        title="Dev loop"
        subtitle="shop · feat/coupons"
        steps={STEPS}
        loops={LOOPS}
        durationMs={505000}
      />
    );
    expect(screen.getByRole('region', { name: 'Dev loop' })).toBeInTheDocument();
    expect(screen.getByText('shop · feat/coupons')).toBeInTheDocument();
    expect(screen.getByText('Iteration 3')).toBeInTheDocument();
    expect(screen.getByText('8m 25s')).toBeInTheDocument();
    expect(screen.getByText('172k tokens')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Running · Build');
  });

  it('reads every step as one sentence and every count as its route', () => {
    render(<AgentLoop steps={STEPS} loops={LOOPS} />);
    expect(steps()).toHaveLength(4);
    expect(
      screen.getByRole('button', {
        name: 'Plan, Step 1 of 4: Done. Planner, Opus 5.5. Split the coupon feature into 4 changes. 1m 6s, 15k tokens. Tools: Linear, Notion',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Build, Step 2 of 4: Running.*Ran 3 times/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'checks failed: QA back to Build, 2 times' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'changes requested: Review back to Build, never' })
    ).toBeInTheDocument();
    expect(screen.getByText('Waiting for its turn')).toBeInTheDocument();
    expect(screen.getByText('–')).toBeInTheDocument();
  });

  it('leaves out loops to unknown steps, forward loops and repeated ids', () => {
    render(
      <AgentLoop
        steps={STEPS}
        loops={[
          ...LOOPS,
          { from: 'plan', to: 'qa', count: 1 },
          { from: 'ship', to: 'plan', count: 1 },
          { ...LOOPS[0], count: 9 },
        ]}
      />
    );
    expect(screen.getByRole('list', { name: 'Times the run went back' }).children).toHaveLength(2);
    expect(screen.getByText('Iteration 3')).toBeInTheDocument();
  });

  it('opens the card of a step and of a count, and closes it on Escape', async () => {
    const onOpenedChange = jest.fn();
    render(<AgentLoop steps={STEPS} loops={LOOPS} onOpenedChange={onOpenedChange} />);
    const plan = screen.getByRole('button', { name: /^Plan, Step 1/ });
    await userEvent.click(plan);
    expect(onOpenedChange).toHaveBeenLastCalledWith({ type: 'step', id: 'plan' });
    const card = await screen.findByRole('dialog', { name: 'Plan' });
    expect(within(card).getByText('Step 1 of 4')).toBeInTheDocument();
    expect(
      within(within(card).getByRole('list', { name: 'Tools' })).getByText('Notion')
    ).toBeInTheDocument();
    expect(plan).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    expect(onOpenedChange).toHaveBeenLastCalledWith(null);

    await userEvent.click(screen.getByRole('button', { name: /^checks failed/ }));
    const loopCard = await screen.findByRole('dialog', { name: 'checks failed' });
    expect(within(loopCard).getByText('QA back to Build')).toBeInTheDocument();
    expect(within(loopCard).getByRole('list', { name: 'Reasons' }).children).toHaveLength(2);
  });

  it('moves focus into a card opened by the user and renders valid markup', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <AgentLoop steps={[{ ...STEPS[0], icon: <svg />, status: 'failed' }, STEPS[1]]} loops={[]} />
    );
    await userEvent.click(screen.getByRole('button', { name: /^Plan, Step 1/ }));
    const card = await screen.findByRole('dialog', { name: 'Plan' });
    await waitFor(() => expect(card.contains(document.activeElement)).toBe(true));
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it('leaves focus in place when a host opens a card after the user opened one', async () => {
    const Host = () => {
      const [opened, setOpened] = React.useState<AgentLoopTarget | null>(null);
      return (
        <>
          <button type="button" onClick={() => setOpened({ type: 'step', id: 'build' })}>
            Show build
          </button>
          <AgentLoop steps={STEPS} loops={LOOPS} opened={opened} onOpenedChange={setOpened} />
        </>
      );
    };
    render(<Host />);
    await userEvent.click(screen.getByRole('button', { name: /^Plan, Step 1/ }));
    await screen.findByRole('dialog', { name: 'Plan' });
    await userEvent.keyboard('{Escape}');
    const show = screen.getByRole('button', { name: 'Show build' });
    await userEvent.click(show);
    await screen.findByRole('dialog', { name: 'Build' });
    expect(show).toHaveFocus();
  });

  it('closes the open card on a click outside', async () => {
    const onOpenedChange = jest.fn();
    render(
      <>
        <button type="button">Outside</button>
        <AgentLoop steps={STEPS} loops={LOOPS} onOpenedChange={onOpenedChange} />
      </>
    );
    await userEvent.click(screen.getByRole('button', { name: /^Plan, Step 1/ }));
    await screen.findByRole('dialog', { name: 'Plan' });
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(onOpenedChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps the step cards at full strength while pointing', async () => {
    const { container } = render(<AgentLoop steps={STEPS} loops={LOOPS} />);
    await userEvent.hover(screen.getByRole('button', { name: /^Plan, Step 1/ }));
    expect(container.querySelectorAll('[data-status][data-dim]')).toHaveLength(0);
  });

  it('follows a controlled card', () => {
    render(
      <AgentLoop steps={STEPS} loops={LOOPS} opened={{ type: 'loop', id: 'review->build' }} />
    );
    expect(screen.getByRole('dialog', { name: 'changes requested' })).toBeInTheDocument();
  });

  it('moves between steps with the arrows, Home and End, with one tab stop', async () => {
    render(<AgentLoop steps={STEPS} loops={LOOPS} />);
    const [plan, build, , review] = steps();
    expect(steps().filter((button) => button.tabIndex === 0)).toEqual([build]);
    build.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(plan).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(review).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(plan).toHaveFocus();
    expect(plan.tabIndex).toBe(0);
  });

  it('shows loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<AgentLoop steps={[]} loading />);
    expect(screen.getByRole('group', { name: 'Loading the loop' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    rerender(<AgentLoop steps={[]} error="Could not load the run" onRetry={onRetry} />);
    expect(screen.getByText('Could not load the run')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<AgentLoop steps={[]} />);
    expect(screen.getByText('No steps in this loop')).toBeInTheDocument();
  });

  it('takes labels, formatters and a slot', () => {
    render(
      <AgentLoop
        steps={[{ id: 'a', label: 'Plan', status: 'done', tokens: 1200 }]}
        withCard={false}
        formatTokens={(value) => `${value}`}
        labels={{ title: 'Цикл', tokens: (value) => `${value} ток.`, runDone: 'Готово' }}
      >
        <p>Artifacts</p>
      </AgentLoop>
    );
    expect(screen.getByRole('region', { name: 'Цикл' })).toBeInTheDocument();
    expect(screen.getAllByText('1200 ток.')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('Готово');
    expect(screen.getByText('Artifacts')).toBeInTheDocument();
  });

  it('marks the way back the run just took', async () => {
    function Harness() {
      const [count, setCount] = React.useState(2);
      return (
        <>
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            Went back
          </button>
          <AgentLoop steps={STEPS} loops={[{ ...LOOPS[0], count }, LOOPS[1]]} />
        </>
      );
    }
    const { container } = render(<Harness />);
    expect(container.querySelector('[data-recent]')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Went back' }));
    expect(container.querySelector('[data-recent]')).toHaveTextContent('3×');
  });
});

describe('AgentLoop artifacts', () => {
  const artifacts = [
    {
      id: 'checkout',
      title: 'Checkout · 1440px',
      caption: 'Pending · QA',
      href: '/shots/checkout.png',
    },
    { id: 'log', title: 'Build log', caption: 'Pending · Build', onClick: jest.fn() },
    { id: 'scan', title: 'Security scan' },
  ];

  it('lists the artifacts under a counted heading', () => {
    render(<AgentLoop steps={STEPS} loops={LOOPS} artifacts={artifacts} />);
    expect(screen.getByRole('heading', { name: 'Artifacts 3' })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Artifacts 3' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(within(list).getByRole('link', { name: /Checkout · 1440px/ })).toHaveAttribute(
      'href',
      '/shots/checkout.png'
    );
    expect(within(list).getByText('Pending · QA')).toBeInTheDocument();
  });

  it('opens an artifact through onClick and leaves plain ones inert', async () => {
    render(<AgentLoop steps={STEPS} artifacts={artifacts} />);
    await userEvent.click(screen.getByRole('button', { name: /Build log/ }));
    expect(artifacts[1].onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: /Security scan/ })).not.toBeInTheDocument();
  });

  it('hides the section while loading, on error and without artifacts', () => {
    const { rerender } = render(<AgentLoop steps={STEPS} artifacts={artifacts} loading />);
    expect(screen.queryByText('Artifacts')).not.toBeInTheDocument();
    rerender(<AgentLoop steps={STEPS} artifacts={artifacts} error="Broken" />);
    expect(screen.queryByText('Artifacts')).not.toBeInTheDocument();
    rerender(<AgentLoop steps={STEPS} />);
    expect(screen.queryByText('Artifacts')).not.toBeInTheDocument();
  });

  it('takes the heading from labels', () => {
    render(<AgentLoop steps={STEPS} artifacts={artifacts} labels={{ artifacts: 'Ergebnisse' }} />);
    expect(screen.getByRole('list', { name: 'Ergebnisse 3' })).toBeInTheDocument();
  });
});
