import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { PLAN_FIXTURE, TRACE_FIXTURE } from './fixtures';
import type { TraceSpan } from './trace-waterfall';
import { TraceWaterfall } from './TraceWaterfall';

function item(name: RegExp) {
  return screen.getByRole('treeitem', { name });
}

describe('TraceWaterfall', () => {
  it('renders the totals, the run status and a tree named by the title', () => {
    render(<TraceWaterfall root={TRACE_FIXTURE} />);
    expect(screen.getByRole('tree', { name: 'Trace' })).toBeInTheDocument();
    expect(screen.getByText('Launch the new pricing page by Friday')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
    const totals = screen.getByText('Duration').closest('dl') as HTMLElement;
    expect(totals).toHaveTextContent('Duration15s');
    expect(totals).toHaveTextContent('Cost$0.13');
    expect(totals).toHaveTextContent('Tokens4.1k');
    expect(totals).toHaveTextContent('LLM calls1');
    expect(totals).toHaveTextContent('Tool calls3');
    expect(totals).toHaveTextContent('Errors1');
  });

  it('names every row with kind, status, duration and cost and gives it a level', () => {
    render(<TraceWaterfall root={TRACE_FIXTURE} />);
    const plan = item(/^Plan the launch/);
    expect(plan).toHaveAttribute(
      'aria-label',
      'Plan the launch, LLM call, Done, 6.9s · $0.12, Slowest'
    );
    expect(plan).toHaveAttribute('aria-level', '2');
    expect(item(/^Researcher/)).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('treeitem').filter((row) => row.tabIndex === 0)).toHaveLength(1);
  });

  it('marks the slowest finished call', () => {
    render(<TraceWaterfall root={TRACE_FIXTURE} />);
    expect(item(/^Plan the launch/)).toHaveTextContent('Slowest');
    render(<TraceWaterfall root={TRACE_FIXTURE} markSlowest={false} />);
    expect(screen.getAllByText('Slowest')).toHaveLength(1);
  });

  it('folds and opens a span with the arrow keys and moves between rows', async () => {
    const onCollapsedChange = jest.fn();
    render(<TraceWaterfall root={TRACE_FIXTURE} onCollapsedChange={onCollapsedChange} />);
    const root = item(/^Orchestrator/);
    act(() => root.focus());
    fireEvent.keyDown(root, { key: 'ArrowDown' });
    expect(item(/^Plan the launch/)).toHaveFocus();
    fireEvent.keyDown(item(/^Plan the launch/), { key: 'ArrowDown' });
    const research = item(/^Researcher/);
    expect(research).toHaveFocus();
    fireEvent.keyDown(research, { key: 'ArrowLeft' });
    expect(onCollapsedChange).toHaveBeenLastCalledWith(['research']);
    expect(research).toHaveAttribute('aria-expanded', 'false');
    expect(research).toHaveTextContent('+3');
    expect(screen.queryByRole('treeitem', { name: /^Query plan usage/ })).not.toBeInTheDocument();
    fireEvent.keyDown(research, { key: 'ArrowRight' });
    expect(onCollapsedChange).toHaveBeenLastCalledWith([]);
    fireEvent.keyDown(research, { key: 'End' });
    expect(item(/^Query plan usage/)).toHaveFocus();
    fireEvent.keyDown(item(/^Query plan usage/), { key: 'Home' });
    expect(root).toHaveFocus();
  });

  it('opens the details of a span as a dialog and closes them with Escape', async () => {
    const onOpenChange = jest.fn();
    render(<TraceWaterfall root={TRACE_FIXTURE} onOpenChange={onOpenChange} />);
    const plan = item(/^Plan the launch/);
    act(() => plan.focus());
    fireEvent.keyDown(plan, { key: 'Enter' });
    const dialog = await screen.findByRole('dialog', { name: 'Plan the launch' });
    expect(onOpenChange).toHaveBeenLastCalledWith('plan', expect.objectContaining({ id: 'plan' }));
    expect(dialog).toHaveTextContent('LLM call · Opus 5.5');
    expect(dialog).toHaveTextContent('Tokens in3.2k');
    expect(dialog).toHaveTextContent('Started+900ms');
    expect(dialog).toHaveTextContent('Three sub-agents');
    expect(plan).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onOpenChange).toHaveBeenLastCalledWith(null, undefined);
    expect(plan).toHaveFocus();
  });

  it('returns focus to the row when the details close with their Close button', async () => {
    render(<TraceWaterfall root={TRACE_FIXTURE} />);
    const plan = item(/^Plan the launch/);
    act(() => plan.focus());
    fireEvent.keyDown(plan, { key: 'Enter' });
    await screen.findByRole('dialog', { name: 'Plan the launch' });
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(plan).toHaveFocus();
  });

  it('shows the failure of a span in its details', async () => {
    render(<TraceWaterfall root={TRACE_FIXTURE} defaultOpenId="search-notion" />);
    const dialog = await screen.findByRole('dialog', { name: 'web_search' });
    expect(dialog).toHaveTextContent('ErrorRate limited');
    expect(dialog).toHaveTextContent('Failed');
  });

  it('switches to the cost axis and reports it', async () => {
    const onMeasureChange = jest.fn();
    render(
      <TraceWaterfall root={TRACE_FIXTURE} withMeasureSwitch onMeasureChange={onMeasureChange} />
    );
    await userEvent.click(screen.getByText('Cost', { selector: 'label, span' }));
    expect(onMeasureChange).toHaveBeenCalledWith('cost');
    expect(item(/^Plan the launch/)).toHaveAttribute(
      'aria-label',
      'Plan the launch, LLM call, Done, $0.12 · 6.9s'
    );
  });

  it('shows a now line and Live while a span runs, and ticks its own clock', () => {
    jest.useFakeTimers();
    const live: TraceSpan = {
      ...TRACE_FIXTURE,
      status: 'running',
      end: undefined,
      children: [{ ...TRACE_FIXTURE.children![0], status: 'running', end: undefined }],
    };
    const startedAt = Date.now() - 12_000;
    const { container } = render(<TraceWaterfall root={live} startedAt={startedAt} />);
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(container.querySelector('[data-live]')).not.toBeNull();
    const before = item(/^Orchestrator/).getAttribute('aria-label');
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(item(/^Orchestrator/).getAttribute('aria-label')).not.toBe(before);
    jest.useRealTimers();
  });

  it('adds a new span with an entrance and keeps the first rows still', () => {
    function Harness() {
      const [root, setRoot] = useState<TraceSpan>({ ...TRACE_FIXTURE, children: [] });
      return (
        <>
          <button type="button" onClick={() => setRoot(TRACE_FIXTURE)}>
            more
          </button>
          <TraceWaterfall root={root} />
        </>
      );
    }
    render(<Harness />);
    expect(item(/^Orchestrator/)).not.toHaveAttribute('data-enter');
    fireEvent.click(screen.getByText('more'));
    expect(item(/^Plan the launch/)).toHaveAttribute('data-enter');
    expect(item(/^Orchestrator/)).not.toHaveAttribute('data-enter');
  });

  it('renders loading, empty and error states', () => {
    const onRetry = jest.fn();
    const { rerender } = render(<TraceWaterfall loading />);
    expect(screen.getByRole('status', { name: 'Loading trace' })).toHaveAttribute('aria-busy');
    rerender(<TraceWaterfall root={null} />);
    expect(screen.getByText('No spans yet')).toBeInTheDocument();
    rerender(<TraceWaterfall error="Could not load the trace" onRetry={onRetry} />);
    expect(screen.getByText('Could not load the trace')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels and formatters', () => {
    render(
      <TraceWaterfall
        root={TRACE_FIXTURE}
        title="Run"
        labels={{ duration: 'Time spent', slowest: 'Slow' }}
        formatCost={(amount) => `${Math.round(amount * 1000)} credits`}
      />
    );
    expect(screen.getByRole('tree', { name: 'Run' })).toBeInTheDocument();
    expect(screen.getByText('Time spent')).toBeInTheDocument();
    expect(screen.getByText('Slow')).toBeInTheDocument();
    expect(screen.getByText('125 credits')).toBeInTheDocument();
  });
});

describe('TraceWaterfall views', () => {
  it('shows every step of a plan against what ran, with the verdict and the finish', () => {
    render(<TraceWaterfall view="plan" root={PLAN_FIXTURE} now={90_000} budget={{ cost: 0.3 }} />);
    expect(screen.getByRole('tree', { name: 'Plan vs actual' })).toBeInTheDocument();
    expect(screen.queryByRole('treeitem', { name: /^Orchestrator/ })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('+10s behind');
    expect(item(/^Draft the copy/)).toHaveAttribute(
      'aria-label',
      'Draft the copy, Done, 52s, planned 40s, 12s late'
    );
    expect(item(/^Read the brief/)).toHaveAttribute(
      'aria-label',
      'Read the brief, Done, 16s, planned 20s, 4s early'
    );
    expect(item(/^Write the tests/)).toHaveAttribute(
      'aria-label',
      'Write the tests, Queued, planned 30s, expected at 1m 30s'
    );
    expect(item(/^Draft the copy/)).toHaveAttribute('aria-level', '1');
    expect(item(/^Draft the copy/)).toHaveTextContent('+12s');
    expect(screen.getByText('Plan 2m 5s')).toBeInTheDocument();
    expect(screen.getByText('ETA 2m 15s')).toBeInTheDocument();
    const header = screen.getByText('Time').closest('dl') as HTMLElement;
    expect(header).toHaveTextContent('Time1m 30s / 2m 5s');
    expect(header).toHaveTextContent('Cost$0.35 / $0.30');
    expect(screen.queryByText('Duration')).not.toBeInTheDocument();
  });

  it('puts each finish chip at its line, a plain check on finished steps and clock ticks on the axis', () => {
    const { container } = render(<TraceWaterfall view="plan" root={PLAN_FIXTURE} now={90_000} />);
    const lanes = Array.from(container.querySelectorAll('[data-anchor]'));
    expect(lanes.map((lane) => [lane.getAttribute('data-anchor'), lane.textContent])).toEqual([
      ['end', 'Plan 2m 5s'],
      ['start', 'ETA 2m 15s'],
    ]);
    expect(lanes[0]).toHaveStyle({ '--v': '125000' });
    expect(item(/^Draft the copy/).querySelector('svg.tabler-icon-check')).not.toBeNull();
    expect(screen.getByText('1m')).toBeInTheDocument();
    expect(screen.getByText('2m')).toBeInTheDocument();
  });

  it('says how far ahead the run is, or that it keeps to the plan', () => {
    const brief = PLAN_FIXTURE.children![0];
    const { unmount } = render(
      <TraceWaterfall view="plan" root={{ ...PLAN_FIXTURE, children: [brief] }} now={16_000} />
    );
    expect(screen.getByRole('status')).toHaveTextContent('4s ahead');
    unmount();
    render(
      <TraceWaterfall
        view="plan"
        root={{ ...PLAN_FIXTURE, children: [{ ...brief, end: 19_500 }] }}
        now={19_500}
        labels={{ onPlan: 'On track' }}
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent('On track');
  });

  it('shows the cost of every step with its tokens and opens the most expensive one', async () => {
    const onOpenChange = jest.fn();
    render(
      <TraceWaterfall
        view="cost"
        root={TRACE_FIXTURE}
        defaultCollapsed={['research']}
        onOpenChange={onOpenChange}
      />
    );
    expect(screen.getByRole('tree', { name: 'Run cost' })).toBeInTheDocument();
    const totals = screen.getByText('Total cost').closest('dl') as HTMLElement;
    expect(totals).toHaveTextContent('Total cost$0.13');
    expect(totals).toHaveTextContent('Total tokens4.1k3.2k in · 880 out');
    expect(item(/^Plan the launch/)).toHaveAttribute(
      'aria-label',
      'Plan the launch, LLM call, Done, $0.12 · 6.9s, 3.2k in · 880 out, Top'
    );
    expect(item(/^Plan the launch/)).toHaveTextContent('Top');
    await userEvent.click(screen.getByRole('button', { name: /Plan the launch/ }));
    expect(onOpenChange).toHaveBeenLastCalledWith('plan', expect.objectContaining({ id: 'plan' }));
    expect(await screen.findByRole('dialog', { name: 'Plan the launch' })).toBeInTheDocument();
  });

  it('switches the cost view between cost and tokens', async () => {
    const onMeasureChange = jest.fn();
    render(<TraceWaterfall view="cost" root={TRACE_FIXTURE} onMeasureChange={onMeasureChange} />);
    expect(screen.getByRole('radio', { name: 'Cost' })).toBeChecked();
    expect(screen.queryByRole('radio', { name: 'Time' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Tokens' }));
    expect(onMeasureChange).toHaveBeenLastCalledWith('tokens');
    expect(item(/^Plan the launch/)).toHaveAttribute(
      'aria-label',
      expect.stringContaining('Plan the launch, LLM call, Done, 4.1k · 6.9s')
    );
  });

  it('leaves the amount out of a step that cost nothing', () => {
    const root: TraceSpan = {
      ...TRACE_FIXTURE,
      children: [
        TRACE_FIXTURE.children![0],
        { id: 'save', title: 'Save', kind: 'tool', status: 'completed', start: 7000, end: 7500 },
      ],
    };
    render(<TraceWaterfall view="cost" root={root} />);
    expect(item(/^Save/)).toHaveAttribute('aria-label', 'Save, Tool call, Done, 500ms');
    expect(item(/^Save/)).not.toHaveTextContent('$0');
  });

  it('opens the most expensive step from inside a folded branch', async () => {
    const root: TraceSpan = {
      ...TRACE_FIXTURE,
      children: [
        TRACE_FIXTURE.children![0],
        {
          ...TRACE_FIXTURE.children![1],
          children: [{ ...TRACE_FIXTURE.children![1].children![0], cost: 0.5 }],
        },
      ],
    };
    const onCollapsedChange = jest.fn();
    render(
      <TraceWaterfall
        view="cost"
        root={root}
        defaultCollapsed={['research']}
        onCollapsedChange={onCollapsedChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /web_search/ }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith([]);
    expect(await screen.findByRole('dialog', { name: 'web_search' })).toBeInTheDocument();
  });
});
