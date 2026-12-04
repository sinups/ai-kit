import React from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { TurnSummary } from './TurnSummary';

describe('TurnSummary/TurnSummary', () => {
  it('renders the summary line with overridable labels', () => {
    const { rerender } = render(
      <TurnSummary durationMs={123_000} tokens={40_000} tokenBudget={100_000} backgroundTasks={2} />
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Took 2m 3s · 40k / 100k · 2 tasks left running'
    );

    rerender(<TurnSummary durationMs={5000} labels={{ worked: (d) => `Ran ${d}` }} />);
    expect(screen.getByRole('status')).toHaveTextContent(/^Ran 5s$/);
  });

  it('keeps the line on one row and gives the full text as a title only when it is cut', () => {
    const { container } = render(<TurnSummary durationMs={8000} tokens={1200} />);
    const status = screen.getByRole('status');
    const tokens = container.querySelectorAll('[data-truncate]')[1] as HTMLElement;
    expect(tokens).toHaveTextContent(/^· 1\.2k tokens$/);

    fireEvent.pointerEnter(status);
    expect(status).not.toHaveAttribute('title');

    Object.defineProperty(tokens, 'scrollWidth', { configurable: true, value: 120 });
    Object.defineProperty(tokens, 'clientWidth', { configurable: true, value: 80 });
    fireEvent.pointerEnter(status);
    expect(status).toHaveAttribute('title', 'Took 8s · 1.2k tokens');
  });

  it('keeps the time, the tokens and the running part apart so the time is never cut first', () => {
    const { container } = render(
      <TurnSummary durationMs={3_900_000} tokens={182_000} backgroundTasks={2} />
    );
    const texts = container.querySelectorAll('[data-truncate]');
    expect(texts).toHaveLength(3);
    expect(texts[0]).toHaveTextContent(/^Took 1h 5m$/);
    expect(texts[0]).not.toContainElement(container.querySelector('[data-turn-summary-separator]'));
    expect(texts[1]).toHaveTextContent(/^· 182k tokens$/);
    expect(texts[2]).toHaveTextContent(/^· 2 tasks left running$/);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Took 1h 5m · 182k tokens · 2 tasks left running'
    );
  });

  it('shows the running part alone without a leading dot', () => {
    const { container } = render(<TurnSummary durationMs={Number.NaN} backgroundTasks={1} />);
    expect(container.querySelector('[data-turn-summary-separator]')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(/^1 task left running$/);
  });

  it('marks the time so a look can set it apart', () => {
    const { container } = render(
      <TurnSummary durationMs={11_000} labels={{ worked: (d) => `Worked for ${d} in total` }} />
    );
    expect(container.querySelector('[data-turn-summary-value]')).toHaveTextContent(/^11s$/);
    expect(screen.getByRole('status')).toHaveTextContent(/^Worked for 11s in total$/);
  });

  it('leaves the time unmarked when the label does not contain it', () => {
    const { container } = render(
      <TurnSummary durationMs={11_000} labels={{ worked: () => 'Done' }} />
    );
    expect(container.querySelector('[data-turn-summary-value]')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(/^Done$/);
  });

  it('shows a clock when nothing is left running', () => {
    const { container } = render(<TurnSummary durationMs={8000} backgroundTasks={0} />);
    const status = screen.getByRole('status');
    expect(status).not.toHaveAttribute('data-running');
    expect(container.querySelector('.tabler-icon-clock')).toHaveAttribute('aria-hidden', 'true');
    expect(status).toHaveTextContent(/^Took 8s$/);
  });

  it('shows a running mark while background tasks run', () => {
    const { container } = render(<TurnSummary durationMs={8000} backgroundTasks={1} />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('data-running', 'true');
    expect(status).toHaveTextContent('Took 8s · 1 task left running');
    expect(container.querySelector('.tabler-icon-clock')).toBeNull();
    const marks = container.querySelectorAll('[aria-hidden="true"]');
    expect(marks.length).toBe(2);
    expect(container.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('shows tokens without a budget', () => {
    render(<TurnSummary durationMs={5000} tokens={1200} />);
    expect(screen.getByRole('status')).toHaveTextContent('Took 5s · 1.2k tokens');
  });

  it('passes className and style to the root', () => {
    render(<TurnSummary durationMs={5000} className="custom" style={{ marginTop: 4 }} />);
    const status = screen.getByRole('status');
    expect(status).toHaveClass('custom');
    expect(status).toHaveStyle({ marginTop: '4px' });
    expect(status).toHaveAttribute('data-turn-summary');
  });

  it('drops broken numbers instead of printing them', () => {
    const { rerender, container } = render(
      <TurnSummary durationMs={Number.NaN} tokens={1200} tokenBudget={0} />
    );
    expect(screen.getByRole('status')).toHaveTextContent(/^1\.2k tokens$/);

    rerender(<TurnSummary durationMs={Number.NaN} />);
    expect(container.querySelector('[data-turn-summary]')).toBeNull();
  });
});
