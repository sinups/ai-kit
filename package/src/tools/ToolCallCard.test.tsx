import React from 'react';
import { MantineProvider } from '@mantine/core';
import { hydrateRoot } from 'react-dom/client';
import type { renderToString as RenderToString } from 'react-dom/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { GenericTool } from './GenericTool';
import { ToolCallCard, ToolCallGroup } from './ToolCallCard';

const { renderToString } = jest.requireActual('react-dom/server.node') as {
  renderToString: typeof RenderToString;
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('ToolCallCard', () => {
  it.each([
    [400, '400ms'],
    [1_000, '1s'],
    [1_500, '1.5s'],
    [9_940, '9.9s'],
    [9_960, '10s'],
    [12_400, '12s'],
    [65_000, '1m 5s'],
  ])('writes %p ms as %p, the same as a tool row', (ms, text) => {
    const { container, unmount } = render(
      <GenericTool title="Searched" isPending={false} lookStatusMark duration={ms} />,
      { wrapper }
    );
    expect(container.querySelector('.duration')).toHaveTextContent(new RegExp(`^${text}$`));
    unmount();
    render(<ToolCallCard name="search_web" status="success" duration={ms} />, { wrapper });
    expect(screen.getByRole('button', { name: /search_web/ })).toHaveTextContent(
      new RegExp(`search_web${text}$`)
    );
  });

  it('shows the name, summary and duration and opens to the arguments and result', () => {
    render(
      <ToolCallCard
        name="search_web"
        summary="Searched for CRM pricing"
        status="success"
        duration={2400}
        args={{ query: 'CRM pricing' }}
        result='{"hits":3}'
      />,
      { wrapper }
    );
    const header = screen.getByRole('button', { name: /search_web/ });
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(header).toHaveTextContent('Searched for CRM pricing');
    expect(header).toHaveTextContent('2.4s');

    fireEvent.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Arguments')).toBeInTheDocument();
    expect(screen.getByText(/"query": "CRM pricing"/)).toBeInTheDocument();
    expect(screen.getByText(/"hits": 3/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy arguments' })).toBeInTheDocument();
  });

  it('opens on failure, offers a retry and closes again on the next run', () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ToolCallCard name="fetch_page" status="running" />, { wrapper });
    expect(screen.getByRole('button', { name: /fetch_page/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );

    rerender(<ToolCallCard name="fetch_page" status="error" error="Timed out" onRetry={onRetry} />);
    const header = screen.getByRole('button', { name: /fetch_page/ });
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(header).toHaveTextContent('Failed');
    expect(screen.getByText('Timed out')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(<ToolCallCard name="fetch_page" status="running" />);
    expect(screen.getByRole('button', { name: /fetch_page/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.getByRole('status')).toHaveTextContent('fetch_page running');
  });

  it('keeps a card the person opened open when it fails and runs again', () => {
    const { rerender } = render(<ToolCallCard name="read_file" status="running" />, { wrapper });
    fireEvent.click(screen.getByRole('button', { name: /read_file/ }));
    rerender(<ToolCallCard name="read_file" status="error" error="Missing" />);
    rerender(<ToolCallCard name="read_file" status="running" />);
    expect(screen.getByRole('button', { name: /read_file/ })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('shows plain text results as text and waits for a result while running', () => {
    const { rerender } = render(
      <ToolCallCard name="run" status="running" defaultOpen args='{"cmd":"ls"}' />,
      { wrapper }
    );
    expect(screen.getByText('Waiting for result…')).toBeInTheDocument();
    rerender(<ToolCallCard name="run" status="success" defaultOpen result="done, 3 files" />);
    expect(screen.getByText('done, 3 files')).toBeInTheDocument();
  });

  it('leaves a controlled card to its owner and reports every toggle', () => {
    const onOpenChange = jest.fn();
    const { rerender } = render(
      <ToolCallCard name="read_file" status="success" open={false} onOpenChange={onOpenChange} />,
      { wrapper }
    );
    const header = screen.getByRole('button', { name: /read_file/ });
    fireEvent.click(header);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(header).toHaveAttribute('aria-expanded', 'false');

    rerender(<ToolCallCard name="read_file" status="success" open onOpenChange={onOpenChange} />);
    expect(header).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(header);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('asks the owner of a controlled card to open it on failure and to close it on the next run', () => {
    const onOpenChange = jest.fn();
    const card = (status: 'running' | 'error', open: boolean) => (
      <ToolCallCard name="fetch_page" status={status} open={open} onOpenChange={onOpenChange} />
    );
    const { rerender } = render(card('running', false), { wrapper });
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(card('error', false));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    rerender(card('error', true));
    rerender(card('running', true));
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('keeps a card that opened on failure open when the call then succeeds, until the next run', () => {
    const { rerender } = render(<ToolCallCard name="fetch_page" status="running" />, { wrapper });
    rerender(<ToolCallCard name="fetch_page" status="error" error="Timed out" />);
    rerender(<ToolCallCard name="fetch_page" status="success" result="ok" />);
    const header = screen.getByRole('button', { name: /fetch_page/ });
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('ok')).toBeInTheDocument();

    rerender(<ToolCallCard name="fetch_page" status="running" />);
    expect(header).toHaveAttribute('aria-expanded', 'false');
  });

  it('does not ask the owner of a controlled card to close it when a failed call succeeds', () => {
    const onOpenChange = jest.fn();
    const card = (status: 'running' | 'error' | 'success', open: boolean) => (
      <ToolCallCard name="fetch_page" status={status} open={open} onOpenChange={onOpenChange} />
    );
    const { rerender } = render(card('running', false), { wrapper });
    rerender(card('error', false));
    rerender(card('error', true));
    rerender(card('success', true));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    rerender(card('running', true));
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('stays closed on failure without openOnError and when it is mounted as failed', () => {
    const { rerender } = render(
      <ToolCallCard name="fetch_page" status="running" openOnError={false} />,
      { wrapper }
    );
    rerender(<ToolCallCard name="fetch_page" status="error" error="404" openOnError={false} />);
    expect(screen.getByRole('button', { name: /fetch_page/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );

    render(<ToolCallCard name="read_file" status="error" error="Missing" />, { wrapper });
    expect(screen.getByRole('button', { name: /read_file/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('keeps the closed body out of reach and returns it when the card opens', () => {
    const { container } = render(
      <ToolCallCard name="read_file" status="success" args={{ path: 'a.ts' }} />,
      { wrapper }
    );
    const header = screen.getByRole('button', { name: /read_file/ });
    const body = container.querySelector(`[id="${header.getAttribute('aria-controls')}"]`);
    expect(body).toHaveAttribute('inert');
    expect(body).toHaveAttribute('aria-hidden', 'true');
    fireEvent.click(header);
    expect(body).not.toHaveAttribute('inert');
    expect(body).toHaveAttribute('aria-hidden', 'false');
  });

  it('shows the error once, as one row, and moves focus to the header on retry', () => {
    const onRetry = jest.fn();
    render(
      <ToolCallCard
        name="fetch_page"
        status="error"
        error="Timed out"
        defaultOpen
        onRetry={onRetry}
      />,
      { wrapper }
    );
    expect(screen.queryByText('The tool call failed')).not.toBeInTheDocument();
    expect(screen.getAllByText('Timed out')).toHaveLength(1);
    const retry = screen.getByRole('button', { name: 'Retry' });
    retry.focus();
    fireEvent.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /fetch_page/ })).toHaveFocus();
  });

  it('takes its texts from labels', () => {
    render(
      <ToolCallCard
        name="fetch_page"
        status="error"
        defaultOpen
        args={{ url: 'a' }}
        onRetry={() => {}}
        labels={{
          failed: 'Ошибка',
          retry: 'Повторить',
          arguments: 'Аргументы',
          copyArguments: 'Скопировать аргументы',
          errorTitle: 'Вызов не удался',
          announceError: '{name}: {error}',
        }}
      />,
      { wrapper }
    );
    expect(screen.getByRole('button', { name: /fetch_page/ })).toHaveTextContent('Ошибка');
    expect(screen.getByRole('button', { name: 'Повторить' })).toBeInTheDocument();
    expect(screen.getByText('Аргументы')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Скопировать аргументы' })).toBeInTheDocument();
    expect(screen.getByText('Вызов не удался')).toBeInTheDocument();
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('fetch_page: Вызов не удался');
  });

  it('shows the time of a running call from the first tick and hides its spinner from assistive tech', () => {
    const { container } = render(<ToolCallCard name="search_web" status="running" />, { wrapper });
    const status = container.querySelector('button [data-status="running"]');
    expect(status).toHaveTextContent('0s');
    expect(status?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(status?.querySelector('svg')).not.toHaveAttribute('data-still');
  });
});

describe('ToolCallGroup', () => {
  it('sums the cards up in its header and lists them when opened', () => {
    render(
      <ToolCallGroup>
        <ToolCallCard name="search_web" status="success" duration={1200} />
        <ToolCallCard name="fetch_page" status="error" duration={800} error="404" />
      </ToolCallGroup>,
      { wrapper }
    );
    const header = screen.getByRole('button', { name: /Used 2 tools/ });
    expect(header).toHaveTextContent('1 failed');
    expect(header).toHaveTextContent('2s');
    fireEvent.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /search_web/ })).toBeInTheDocument();
  });

  it('counts calls that ran side by side once, from the first start to the last end', () => {
    render(
      <ToolCallGroup>
        <ToolCallCard name="search_web" status="success" startedAt={0} duration={1400} />
        <ToolCallCard name="fetch_page" status="success" startedAt={0} duration={3400} />
      </ToolCallGroup>,
      { wrapper }
    );
    expect(screen.getByRole('button', { name: /Used 2 tools/ })).toHaveTextContent('3.4s');
  });

  it('keeps the group time from the first start when an earlier call finishes', () => {
    jest.useFakeTimers();
    try {
      const start = Date.now();
      jest.setSystemTime(start + 5000);
      const { rerender } = render(
        <ToolCallGroup>
          <ToolCallCard name="search_web" status="running" startedAt={start} />
          <ToolCallCard name="fetch_page" status="running" startedAt={start + 3000} />
        </ToolCallGroup>,
        { wrapper }
      );
      const header = screen.getByRole('button', { name: /Using tools…/ });
      expect(header).toHaveTextContent('· 5s');

      rerender(
        <ToolCallGroup>
          <ToolCallCard name="search_web" status="success" startedAt={start} duration={5000} />
          <ToolCallCard name="fetch_page" status="running" startedAt={start + 3000} />
        </ToolCallGroup>
      );
      expect(header).toHaveTextContent('· 5s');
    } finally {
      jest.useRealTimers();
    }
  });

  it('measures a run that started after the first render and keeps the result', () => {
    jest.useFakeTimers();
    try {
      const { rerender } = render(<ToolCallCard name="search_web" status="success" />, {
        wrapper,
      });
      rerender(<ToolCallCard name="search_web" status="running" />);
      act(() => {
        jest.advanceTimersByTime(2400);
      });
      rerender(<ToolCallCard name="search_web" status="success" />);
      expect(screen.getByRole('button', { name: /search_web/ })).toHaveTextContent('2.4s');
    } finally {
      jest.useRealTimers();
    }
  });

  it('measures the same run under StrictMode', () => {
    jest.useFakeTimers();
    try {
      const card = (status: 'running' | 'success') => (
        <React.StrictMode>
          <ToolCallCard name="search_web" status={status} />
        </React.StrictMode>
      );
      const { rerender } = render(card('success'), { wrapper });
      act(() => {
        jest.advanceTimersByTime(4000);
      });
      rerender(card('running'));
      const header = screen.getByRole('button', { name: /search_web/ });
      expect(header).toHaveTextContent('0s');
      act(() => {
        jest.advanceTimersByTime(3200);
      });
      expect(header).toHaveTextContent('3s');
      rerender(card('success'));
      expect(header).toHaveTextContent('3.2s');
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      expect(header).toHaveTextContent('3.2s');
    } finally {
      jest.useRealTimers();
    }
  });

  it('leaves the elapsed time out of the server markup so hydration matches', () => {
    const card = (
      <MantineProvider>
        <ToolCallCard name="search_web" status="running" startedAt={Date.now() - 5000} />
      </MantineProvider>
    );
    expect(renderToString(card)).not.toMatch(/\ds</);

    const errors = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const container = document.createElement('div');
      document.body.appendChild(container);
      container.innerHTML = renderToString(card);
      const status = container.querySelector('[data-status="running"] [data-status="running"]');
      expect(status).not.toBeNull();
      expect(status).toHaveTextContent('');
      let root: ReturnType<typeof hydrateRoot> | undefined;
      act(() => {
        root = hydrateRoot(container, card);
      });
      expect(status).toHaveTextContent('5s');
      act(() => root?.unmount());
      container.remove();
    } finally {
      errors.mockRestore();
    }
  });

  it('says it is using tools while any card runs', () => {
    render(
      <ToolCallGroup>
        <ToolCallCard name="search_web" status="success" duration={1200} />
        <ToolCallCard name="fetch_page" status="running" />
      </ToolCallGroup>,
      { wrapper }
    );
    expect(screen.getByRole('button', { name: /Using tools…/ })).toBeInTheDocument();
  });

  it('counts only tool call cards, also inside fragments, and names the failed ones', () => {
    const { container } = render(
      <ToolCallGroup>
        <>
          <ToolCallCard name="search_web" status="success" duration={1200} />
          <ToolCallCard name="fetch_page" status="error" duration={800} error="404" />
        </>
        <p>note</p>
        {null}
      </ToolCallGroup>,
      { wrapper }
    );
    const header = screen.getByRole('button', { name: /Used 2 tools/ });
    expect(header).toHaveTextContent('1 failed');
    expect(container.querySelector('[role="status"]')).toHaveTextContent('Used 2 tools, 1 failed');
    expect(screen.getByText('note')).toBeInTheDocument();
  });

  it('takes its label, total time and texts from props', () => {
    render(
      <ToolCallGroup
        label="Researched pricing"
        duration={65000}
        labels={{ failed: (count) => `сбоев: ${count}` }}
      >
        <ToolCallCard name="search_web" status="success" duration={1200} />
        <ToolCallCard name="fetch_page" status="error" duration={800} />
      </ToolCallGroup>,
      { wrapper }
    );
    const header = screen.getByRole('button', { name: /Researched pricing/ });
    expect(header).toHaveTextContent('сбоев: 1');
    expect(header).toHaveTextContent('1m 5s');
  });

  it('reports a controlled group to its owner without toggling itself', () => {
    const onOpenChange = jest.fn();
    render(
      <ToolCallGroup open={false} onOpenChange={onOpenChange}>
        <ToolCallCard name="search_web" status="success" />
      </ToolCallGroup>,
      { wrapper }
    );
    const header = screen.getByRole('button', { name: /Used 1 tool/ });
    fireEvent.click(header);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(header).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves only its header while it runs: the spinners of its cards stand still', () => {
    const { container, rerender } = render(
      <ToolCallGroup defaultOpen>
        <ToolCallCard name="search_web" status="running" />
      </ToolCallGroup>,
      { wrapper }
    );
    expect(container.querySelector('[data-tool-call] [data-status="running"] svg')).toHaveAttribute(
      'data-still'
    );
    rerender(
      <ToolCallGroup defaultOpen>
        <ToolCallCard name="search_web" status="success" />
      </ToolCallGroup>
    );
    expect(container.querySelector('[data-still]')).toBeNull();
  });
});
