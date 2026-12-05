import React, { useState } from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { TokenBudgetModel, TokenBudgetRun } from './token-budget';
import { TokenBudget } from './TokenBudget';

const MODELS: TokenBudgetModel[] = [
  { id: 'opus', name: 'Opus 5.5' },
  { id: 'gpt', name: 'GPT-5' },
  { id: 'gemini', name: 'Gemini Pro' },
  { id: 'haiku', name: 'Haiku 5.5' },
];

const RUNS: TokenBudgetRun[] = [
  { id: '1201', tokens: 150_000, model: 'opus' },
  { id: '1202', tokens: 177_000, model: 'opus' },
  { id: '1203', tokens: 90_000, model: 'haiku' },
  { id: '1204', tokens: 371_000, model: 'opus' },
  { id: '1205', tokens: 169_000, model: 'gpt' },
];

function chart() {
  return screen.getByRole('group', { name: /Tokens per run/ });
}

function bars(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>('[class*="bar"][data-tone]'));
}

const NativePointerEvent = window.PointerEvent;

class TestPointerEvent extends MouseEvent {
  pointerType: string;

  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? 'mouse';
  }
}

beforeAll(() => {
  window.PointerEvent = (NativePointerEvent ?? TestPointerEvent) as typeof PointerEvent;
});

afterAll(() => {
  window.PointerEvent = NativePointerEvent;
});

describe('TokenBudget', () => {
  it('reads the average, the limit and how many runs went over', () => {
    render(<TokenBudget runs={RUNS} limit={250_000} models={MODELS} title="Research agent" />);
    expect(screen.getByRole('region', { name: 'Research agent' })).toBeInTheDocument();
    expect(screen.getByText('191k')).toBeInTheDocument();
    expect(screen.getByText('1 over budget')).toHaveAttribute('aria-live', 'polite');
    expect(chart()).toHaveAccessibleName(
      'Tokens per run, 5 runs, 1 over the limit – arrow keys show each one'
    );
  });

  it('draws one bar per run in its model color and marks the run over the limit', () => {
    const { container } = render(<TokenBudget runs={RUNS} limit={250_000} models={MODELS} />);
    const list = bars(container);
    expect(list).toHaveLength(5);
    expect(list.map((bar) => bar.dataset.tone)).toEqual(['1', '1', '4', '1', '2']);
    expect(list[3]).toHaveAttribute('data-over');
    expect(list[0]).not.toHaveAttribute('data-over');
    expect(list.every((bar) => bar.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('says the runs are within budget when none went over', () => {
    render(<TokenBudget runs={RUNS.slice(0, 3)} limit={250_000} />);
    expect(screen.getByText('Within budget')).not.toHaveAttribute('data-over');
    expect(screen.getByText('Limit').parentElement).not.toHaveAttribute('data-over');
  });

  it('marks the limit pill only when a run went over', () => {
    render(<TokenBudget runs={RUNS} limit={250_000} />);
    expect(screen.getByText('Limit').parentElement).toHaveAttribute('data-over');
  });

  it('walks the runs with the arrow keys and reads the picked one', async () => {
    const onActiveRunChange = jest.fn();
    const { container } = render(
      <TokenBudget
        runs={RUNS}
        limit={250_000}
        models={MODELS}
        onActiveRunChange={onActiveRunChange}
      />
    );
    await userEvent.tab();
    expect(chart()).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Run 1205 · GPT-5Tokens169k');
    expect(onActiveRunChange).toHaveBeenLastCalledWith('1205');
    await userEvent.keyboard('{ArrowLeft}');
    expect(status).toHaveTextContent('Run 1204 · Opus 5.5Tokens371kOver by121k');
    const list = bars(container);
    expect(list[3]).toHaveAttribute('data-active');
    expect(list[4]).toHaveAttribute('data-dimmed');
    await userEvent.keyboard('{Home}');
    expect(status).toHaveTextContent('Run 1201');
    await userEvent.keyboard('{End}');
    expect(status).toHaveTextContent('Run 1205');
    await userEvent.keyboard('{Escape}');
    expect(status).toBeEmptyDOMElement();
    expect(onActiveRunChange).toHaveBeenLastCalledWith(null);
  });

  it('starts from the oldest run with ArrowRight and opens the picked run with Enter', async () => {
    const onRunClick = jest.fn();
    render(<TokenBudget runs={RUNS} limit={250_000} onRunClick={onRunClick} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onRunClick).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    expect(onRunClick).toHaveBeenCalledWith(RUNS[1]);
  });

  it('follows a controlled picked run', () => {
    function Linked() {
      const [active, setActive] = useState<string | null>('1203');
      return (
        <>
          <button type="button" onClick={() => setActive('1201')}>
            first
          </button>
          <TokenBudget
            runs={RUNS}
            limit={250_000}
            activeRun={active}
            onActiveRunChange={setActive}
          />
        </>
      );
    }
    render(<Linked />);
    expect(screen.getByRole('status')).toHaveTextContent('Run 1203 · haiku');
    fireEvent.click(screen.getByRole('button', { name: 'first' }));
    expect(screen.getByRole('status')).toHaveTextContent('Run 1201 · opus');
  });

  it('picks the run under the mouse and lets it go when the mouse leaves', () => {
    const { container } = render(<TokenBudget runs={RUNS} limit={250_000} />);
    const plot = container.querySelector<HTMLElement>('[class*="plot"]')!;
    plot.getBoundingClientRect = () =>
      ({ left: 0, width: 500, top: 0, height: 56, right: 500, bottom: 56 }) as DOMRect;
    fireEvent.pointerMove(plot, { clientX: 450, pointerType: 'mouse' });
    expect(screen.getByRole('status')).toHaveTextContent('Run 1205');
    fireEvent.pointerLeave(plot, { pointerType: 'mouse' });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('picks a run on the first tap and opens it on the second', () => {
    const onRunClick = jest.fn();
    const { container } = render(
      <TokenBudget runs={RUNS} limit={250_000} onRunClick={onRunClick} />
    );
    const plot = container.querySelector<HTMLElement>('[class*="plot"]')!;
    plot.getBoundingClientRect = () =>
      ({ left: 0, width: 500, top: 0, height: 56, right: 500, bottom: 56 }) as DOMRect;
    fireEvent.pointerDown(plot, { clientX: 50, pointerType: 'touch' });
    fireEvent.click(plot);
    expect(screen.getByRole('status')).toHaveTextContent('Run 1201');
    expect(onRunClick).not.toHaveBeenCalled();
    fireEvent.pointerDown(plot, { clientX: 60, pointerType: 'touch' });
    fireEvent.click(plot);
    expect(onRunClick).toHaveBeenCalledWith(RUNS[0]);
  });

  it('folds models past four into a count in the legend', () => {
    const models = [...MODELS, { id: 'llama', name: 'Llama' }];
    const { container } = render(<TokenBudget runs={RUNS} limit={250_000} models={models} />);
    const legend = container.querySelector('[class*="legend"]')!;
    expect(legend).toHaveAttribute('aria-hidden', 'true');
    expect(legend).toHaveTextContent('Opus 5.5GPT-5Gemini Pro+2 more');
  });

  it('counts the keys that wrap past the legend line into the same count', () => {
    const offsetTop = jest
      .spyOn(HTMLElement.prototype, 'offsetTop', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return ['Gemini Pro', 'Haiku 5.5'].includes(this.title) ? 16 : 0;
      });
    try {
      const { container } = render(<TokenBudget runs={RUNS} limit={250_000} models={MODELS} />);
      const legend = container.querySelector('[class*="legend"]')!;
      expect(legend).toHaveTextContent(/\+2 more$/);
    } finally {
      offsetTop.mockRestore();
    }
  });

  it('shows Open only with onOpen and formats every count', async () => {
    const onOpen = jest.fn();
    const { rerender } = render(<TokenBudget runs={RUNS} limit={250_000} />);
    expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument();
    rerender(
      <TokenBudget
        runs={RUNS}
        limit={250_000}
        onOpen={onOpen}
        formatTokens={(value) => `${value} cr`}
        labels={{ perRun: 'credits / run', open: 'Details' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Details' }));
    expect(onOpen).toHaveBeenCalled();
    expect(screen.getByText(/credits \/ run/)).toBeInTheDocument();
    expect(screen.getByText('250000 cr', { selector: '[class*="pillValue"]' })).toBeInTheDocument();
  });

  it('has loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender, container } = render(<TokenBudget runs={[]} limit={250_000} loading />);
    expect(container.querySelector('[aria-busy="true"]')).toHaveAttribute(
      'aria-label',
      'Loading token use'
    );
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    rerender(<TokenBudget runs={[]} limit={250_000} />);
    expect(screen.getByText('No runs yet')).toBeInTheDocument();
    rerender(
      <TokenBudget runs={RUNS} limit={250_000} error="Could not load the runs." onRetry={onRetry} />
    );
    expect(screen.getByText('Could not load the runs.')).toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('draws no limit and no over count without a limit', () => {
    const { container } = render(<TokenBudget runs={RUNS} limit={0} />);
    expect(screen.queryByText(/over budget|Within budget/)).not.toBeInTheDocument();
    expect(container.querySelector('[class*="limit"][aria-hidden]')).toBeNull();
    expect(chart()).toHaveAccessibleName(
      'Tokens per run, 5 runs, 0 over the limit – arrow keys show each one'
    );
  });
});
