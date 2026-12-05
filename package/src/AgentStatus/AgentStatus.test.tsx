import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { MantineProvider } from '@mantine/core';
import { act, render as renderPlain } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AgentStatus } from './AgentStatus';

describe('AgentStatus/AgentStatus', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the label, elapsed time and tokens', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T00:00:10Z'));
    render(
      <AgentStatus
        startedAt={new Date('2026-01-01T00:00:00Z')}
        lastActivityAt={Date.now()}
        tokens={1234}
      />
    );
    expect(screen.getByText('Thinking')).toBeInTheDocument();
    expect(screen.getByText('10s')).toBeInTheDocument();
    expect(screen.getByText('↓ 1.2k tokens')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/^Thinking$/);
  });

  it('switches to the stalled state after the threshold', () => {
    jest.useFakeTimers();
    const now = Date.now();
    const { container } = render(
      <AgentStatus
        lastActivityAt={now}
        labels={{ stalled: 'Waiting for response' }}
        stallAfterMs={1000}
      />
    );
    expect(container.querySelector('[data-stalled]')).toBeNull();
    act(() => {
      jest.advanceTimersByTime(1600);
    });
    expect(container.querySelector('[data-stalled]')).not.toBeNull();
    expect(screen.getByText('Waiting for response')).toBeInTheDocument();
  });

  it('calls onStop', async () => {
    const onStop = jest.fn();
    render(<AgentStatus onStop={onStop} labels={{ stop: 'Interrupt' }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Interrupt' }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('turns into a check and the done label when the work is finished', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T00:00:07Z'));
    const startedAt = new Date('2026-01-01T00:00:00Z');
    const { container, rerender } = render(
      <AgentStatus startedAt={startedAt} lastActivityAt={Date.now()} onStop={() => {}} />
    );
    expect(container.querySelector('[data-done]')).toBeNull();
    rerender(
      <AgentStatus startedAt={startedAt} lastActivityAt={Date.now()} onStop={() => {}} done />
    );
    expect(container.querySelector('[data-done]')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Thought for 7s');
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/^Thought for 7s$/);
    expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
  });

  it('rolls the old label out when the phase changes and says Done without a start', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MantineProvider>{children}</MantineProvider>
    );
    const { rerender } = renderPlain(<AgentStatus label="Searching the web" minStatusMs={0} />, {
      wrapper,
    });
    rerender(<AgentStatus label="Reading sources" minStatusMs={0} />);
    expect(screen.getByText('Reading sources')).toBeInTheDocument();
    expect(screen.getByText('Searching the web').closest('[aria-hidden]')).not.toBeNull();
    rerender(<AgentStatus label="Reading sources" minStatusMs={0} done />);
    expect(screen.getByRole('status')).toHaveTextContent(/Done$/);
  });

  it('releases the fixed width when a label of the same width arrives mid-glide', () => {
    jest.useFakeTimers();
    const offsetWidth = jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(function measure(this: HTMLElement) {
        return (this.textContent ?? '').length * 10;
      });
    try {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MantineProvider>{children}</MantineProvider>
      );
      const { rerender } = renderPlain(<AgentStatus label="Search" minStatusMs={0} />, {
        wrapper,
      });
      const box = screen.getByRole('status').firstElementChild as HTMLElement;

      rerender(<AgentStatus label="Reading sources" minStatusMs={0} />);
      expect(box.style.width).toBe('150px');

      act(() => {
        jest.advanceTimersByTime(200);
      });
      rerender(<AgentStatus label="Writing answer." minStatusMs={0} />);
      expect(box.style.width).toBe('150px');

      act(() => {
        jest.advanceTimersByTime(480);
      });
      expect(box.style.width).toBe('');
    } finally {
      offsetWidth.mockRestore();
    }
  });

  it('keeps the warning plate of a stalled pill', () => {
    const css = readFileSync(join(__dirname, 'AgentStatus.module.css'), 'utf8');
    const pill = css.indexOf(".root[data-variant='pill'] {");
    const stalledPill = css.indexOf(".root[data-variant='pill'][data-stalled] {");
    expect(pill).toBeGreaterThan(-1);
    expect(stalledPill).toBeGreaterThan(pill);
    const rule = css.slice(stalledPill, css.indexOf('}', stalledPill));
    expect(rule).toMatch(/border-color: var\(--ae-warning-border\);/);
    expect(rule).toMatch(/background-color: var\(--ae-warning-bg\);/);
  });

  it('can sit in a pill without the spinner', () => {
    const { container } = render(<AgentStatus variant="pill" withSpinner={false} />);
    expect(container.querySelector('[data-variant="pill"]')).not.toBeNull();
    expect(container.querySelector('svg')).toBeNull();
  });

  it('shows stalled actions only in the stalled state, next to Stop', () => {
    jest.useFakeTimers();
    render(
      <AgentStatus
        lastActivityAt={Date.now()}
        stallAfterMs={1000}
        onStop={() => {}}
        stalledActions={<button type="button">Ask again</button>}
      />
    );
    expect(screen.queryByRole('button', { name: 'Ask again' })).toBeNull();
    act(() => {
      jest.advanceTimersByTime(1600);
    });
    const ask = screen.getByRole('button', { name: 'Ask again' });
    expect(ask.nextElementSibling).toBe(screen.getByRole('button', { name: 'Stop' }));
  });

  it('keeps the warning icon of a stalled line without the spinner', () => {
    jest.useFakeTimers();
    const { container } = render(
      <AgentStatus lastActivityAt={Date.now()} stallAfterMs={1000} withSpinner={false} />
    );
    expect(container.querySelector('svg')).toBeNull();
    act(() => {
      jest.advanceTimersByTime(1600);
    });
    expect(container.querySelector('[data-stalled] svg')).not.toBeNull();
  });

  it('does not go stalled while paused', () => {
    jest.useFakeTimers();
    const { container } = render(
      <AgentStatus lastActivityAt={Date.now()} stallAfterMs={1000} paused />
    );
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(container.querySelector('[data-stalled]')).toBeNull();
  });

  it('shows tokens without a start and drops zero tokens and the separator', () => {
    const { rerender } = render(<AgentStatus tokens={1500} />);
    expect(screen.getByText('↓ 1.5k tokens')).toBeInTheDocument();
    expect(screen.queryByText('·')).toBeNull();
    rerender(<AgentStatus tokens={0} />);
    expect(screen.queryByText(/tokens/)).toBeNull();
  });

  it('leaves the time and tokens out of a pill unless asked', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T00:00:10Z'));
    const startedAt = new Date('2026-01-01T00:00:00Z');
    const { rerender } = render(
      <AgentStatus variant="pill" startedAt={startedAt} lastActivityAt={Date.now()} tokens={900} />
    );
    expect(screen.queryByText('10s')).toBeNull();
    expect(screen.queryByText(/tokens/)).toBeNull();
    rerender(
      <AgentStatus
        variant="pill"
        withMeta
        startedAt={startedAt}
        lastActivityAt={Date.now()}
        tokens={900}
      />
    );
    expect(screen.getByText('10s')).toBeInTheDocument();
    expect(screen.getByText('↓ 900 tokens')).toBeInTheDocument();
  });

  it('brings the spinner back and drops the frozen done label when done is cleared', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T00:00:04Z'));
    const startedAt = new Date('2026-01-01T00:00:00Z');
    const { container, rerender } = render(
      <AgentStatus startedAt={startedAt} lastActivityAt={Date.now()} paused done />
    );
    expect(screen.getByRole('status')).toHaveTextContent('Thought for 4s');
    rerender(<AgentStatus label="Writing" startedAt={startedAt} paused minStatusMs={0} />);
    expect(container.querySelector('[data-done]')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(/Writing$/);
  });

  it('gives a cut label its full text as a title only then', () => {
    const scroll = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function measure(this: HTMLElement) {
        return (this.textContent ?? '').length * 10;
      });
    const client = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(() => 200);
    try {
      const { rerender } = render(
        <AgentStatus labels={{ doneShort: 'Reading' }} minStatusMs={0} done />
      );
      expect(screen.getByRole('status').querySelector('[title]')).toBeNull();
      rerender(
        <AgentStatus
          labels={{ doneShort: 'Reading the quarterly revenue workbook' }}
          minStatusMs={0}
          done
        />
      );
      const label = screen.getByText('Reading the quarterly revenue workbook');
      expect(label).toHaveAttribute('title', 'Reading the quarterly revenue workbook');
    } finally {
      scroll.mockRestore();
      client.mockRestore();
    }
  });

  it('clips the label without an ellipsis while the width glides, and measures the cut after', () => {
    jest.useFakeTimers();
    const scroll = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function measure(this: HTMLElement) {
        return (this.textContent ?? '').length * 10;
      });
    const client = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(() => 200);
    try {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MantineProvider>{children}</MantineProvider>
      );
      const { rerender } = renderPlain(<AgentStatus label="Thinking" minStatusMs={0} />, {
        wrapper,
      });
      rerender(<AgentStatus label="Reading the quarterly revenue workbook" minStatusMs={0} />);
      const box = screen.getByRole('status').firstElementChild as HTMLElement;
      expect(box).toHaveAttribute('data-gliding');
      expect(screen.getByRole('status').querySelector('[title]')).toBeNull();
      act(() => {
        jest.advanceTimersByTime(600);
      });
      expect(box).not.toHaveAttribute('data-gliding');
      expect(screen.getByRole('status').querySelector('[title]')).toHaveAttribute(
        'title',
        'Reading the quarterly revenue workbook'
      );
      const css = readFileSync(join(__dirname, 'AgentStatus.module.css'), 'utf8');
      expect(css).toMatch(
        /\.text\[data-gliding\] :is\(\.label, \.label > \.shine\) \{\s*text-overflow: clip;/
      );
    } finally {
      scroll.mockRestore();
      client.mockRestore();
      jest.useRealTimers();
    }
  });

  it('does not keep the leaving label with reduced motion', () => {
    const matchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    try {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MantineProvider>{children}</MantineProvider>
      );
      const { rerender } = renderPlain(<AgentStatus label="Searching the web" minStatusMs={0} />, {
        wrapper,
      });
      rerender(<AgentStatus label="Reading sources" minStatusMs={0} />);
      expect(screen.getByText('Reading sources')).toBeInTheDocument();
      expect(screen.queryByText('Searching the web')).toBeNull();
    } finally {
      window.matchMedia = matchMedia;
    }
  });

  it('lets only the label and the tokens shrink, and drops the tokens whole first', () => {
    const css = readFileSync(join(__dirname, 'AgentStatus.module.css'), 'utf8');
    expect(css).toMatch(/\.root > :not\(\.status, \.tokens\) \{\s*flex-shrink: 0;/);
    expect(css).toMatch(
      /\.tokens \{[^}]*flex: 0 1000 auto;[^}]*flex-wrap: wrap;[^}]*overflow: hidden;/
    );
    expect(css).toMatch(/\.label \{[^}]*text-overflow: ellipsis;/);
    expect(css).toMatch(/\.root \{[^}]*max-width: 100%;/);
    expect(css).not.toMatch(/color 2s/);
    expect(css).toMatch(/color 150ms var\(--ae-ease\),\s*background-color 150ms var\(--ae-ease\);/);
  });
});
