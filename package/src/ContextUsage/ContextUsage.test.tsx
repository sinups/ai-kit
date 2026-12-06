import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { act, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContextUsage } from './ContextUsage';

describe('ContextUsage/ContextUsage', () => {
  it('opens the details on the first render without moving focus into them', async () => {
    render(<ContextUsage used={1000} total={200_000} defaultOpened />);
    expect(await screen.findByText('1k / 200k tokens · <1%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Context usage/ })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(document.activeElement).toBe(document.body);
  });

  it('leaves the focus on the page when the host opens the details through opened', async () => {
    render(
      <>
        <input aria-label="Message" autoFocus />
        <ContextUsage
          used={1000}
          total={200_000}
          breakdown={[{ id: 'system', label: 'System prompt', tokens: 1000 }]}
          onRemoveItem={() => {}}
          opened
        />
      </>
    );
    expect(await screen.findByText('System prompt')).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();
  });

  it('Enter on the ring of details the host holds open moves the focus into them instead of closing them', async () => {
    const onOpenChange = jest.fn();
    render(
      <ContextUsage
        used={1000}
        total={200_000}
        breakdown={[{ id: 'system', label: 'System prompt', tokens: 1000 }]}
        onRemoveItem={() => {}}
        opened
        onOpenChange={onOpenChange}
      />
    );
    expect(await screen.findByText('System prompt')).toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: /Context usage/ });
    trigger.focus();

    await userEvent.keyboard('{Enter}');

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    );
  });

  it('returns the focus to the ring after Escape in details pinned from the keyboard', async () => {
    render(
      <ContextUsage
        used={1000}
        total={200_000}
        breakdown={[{ id: 'system', label: 'System prompt', tokens: 1000 }]}
        onRemoveItem={() => {}}
        defaultOpened
      />
    );
    expect(await screen.findByText('System prompt')).toBeInTheDocument();
    screen.getByRole('button', { name: /Context usage/ }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    );

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole('button', { name: /Context usage/ })).toHaveFocus();
  });

  it('Escape on the ring closes details the host holds open', async () => {
    const onOpenChange = jest.fn();
    render(<ContextUsage used={1000} total={200_000} opened onOpenChange={onOpenChange} />);
    expect(await screen.findByText('1k / 200k tokens · <1%')).toBeInTheDocument();
    screen.getByRole('button', { name: /Context usage/ }).focus();

    await userEvent.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('a click on the ring still closes details opened on the first render', async () => {
    render(<ContextUsage used={1000} total={200_000} defaultOpened />);
    const trigger = screen.getByRole('button', { name: /Context usage/ });
    expect(await screen.findByText('1k / 200k tokens · <1%')).toBeInTheDocument();

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('follows a controlled open state and reports the requested changes', async () => {
    const onOpenChange = jest.fn();
    const { rerender } = render(
      <ContextUsage used={1000} total={200_000} opened={false} onOpenChange={onOpenChange} />
    );
    const trigger = screen.getByRole('button', { name: /Context usage/ });
    await userEvent.click(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    rerender(<ContextUsage used={1000} total={200_000} opened onOpenChange={onOpenChange} />);
    expect(await screen.findByText('1k / 200k tokens · <1%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Context usage/ }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('opens on the next click after the host closed the details itself', async () => {
    const onOpenChange = jest.fn();
    function Host({ opened }: { opened: boolean }) {
      return (
        <ContextUsage used={1000} total={200_000} opened={opened} onOpenChange={onOpenChange} />
      );
    }
    const trigger = () => screen.getByRole('button', { name: /Context usage/ });
    const { rerender } = render(<Host opened={false} />);
    await userEvent.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    rerender(<Host opened />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    rerender(<Host opened={false} />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    onOpenChange.mockClear();
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it('opens on the next click after the host declined an open', async () => {
    const onOpenChange = jest.fn();
    render(<ContextUsage used={1000} total={200_000} opened={false} onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole('button', { name: /Context usage/ });
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    expect(onOpenChange.mock.calls).toEqual([[true], [true]]);
  });

  it('writes token counts with formatTokens', async () => {
    render(
      <ContextUsage
        used={175_600}
        total={200_000}
        defaultOpened
        formatTokens={(tokens) => `${(tokens / 1000).toFixed(1)}K`}
      />
    );
    expect(await screen.findByText('175.6K / 200.0K tokens · 88%')).toBeInTheDocument();
  });

  it('exposes the level and percentage', () => {
    const { container } = render(<ContextUsage used={170_000} total={200_000} withLabel />);
    expect(container.querySelector('[data-level="warning"]')).not.toBeNull();
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Context usage: 85%' })).toBeInTheDocument();
  });

  it('shows the breakdown and compact action on click', async () => {
    const onCompact = jest.fn();
    render(
      <ContextUsage
        used={196_000}
        total={200_000}
        segments={[
          { label: 'System', value: 6000 },
          { label: 'Messages', value: 190_000 },
        ]}
        onCompact={onCompact}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Context usage/ }));
    expect(await screen.findByText('196k / 200k tokens · 98%')).toBeInTheDocument();
    expect(screen.getByText('Messages')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Compact conversation' }));
    expect(onCompact).toHaveBeenCalledTimes(1);
  });

  it('keeps the details open while the pointer moves from the trigger into them', async () => {
    jest.useFakeTimers();
    try {
      render(<ContextUsage used={1000} total={200_000} />);
      const trigger = screen.getByRole('button', { name: /Context usage/ });
      fireEvent.mouseEnter(trigger);
      const details = await screen.findByText('1k / 200k tokens · <1%');
      fireEvent.mouseLeave(trigger);
      fireEvent.mouseEnter(details);
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(screen.getByText('1k / 200k tokens · <1%')).toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  it('hides the compact action below the warning threshold', async () => {
    render(<ContextUsage used={1000} total={200_000} onCompact={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: /Context usage/ }));
    expect(await screen.findByText('1k / 200k tokens · <1%')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Compact conversation' })).toBeNull();
  });

  it('reaches the danger level at dangerAt and announces the level', () => {
    const { container, rerender } = render(<ContextUsage used={100_000} total={200_000} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    rerender(<ContextUsage used={170_000} total={200_000} />);
    expect(screen.getByRole('status')).toHaveTextContent('Context window is filling up');
    rerender(<ContextUsage used={194_000} total={200_000} />);
    expect(container.querySelector('[data-level="danger"]')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Context window is almost full');
    rerender(<ContextUsage used={170_000} total={200_000} warnAt={0.9} dangerAt={0.99} />);
    expect(container.querySelector('[data-level="normal"]')).not.toBeNull();
  });

  it('clamps usage above the window and survives an empty window', () => {
    const { rerender } = render(<ContextUsage used={250_000} total={200_000} />);
    expect(screen.getByRole('button', { name: 'Context usage: 100%' })).toBeInTheDocument();
    rerender(<ContextUsage used={10} total={0} />);
    expect(screen.getByRole('button', { name: 'Context usage: 0%' })).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    render(<ContextUsage used={170_000} total={200_000} onCompact={() => {}} />);
    const trigger = screen.getByRole('button', { name: /Context usage/ });
    await userEvent.click(trigger);
    expect(await screen.findByRole('button', { name: 'Compact conversation' })).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  });

  it('moves the focus to the ring before compacting, so it is not lost with the button', async () => {
    function Compactable() {
      const [used, setUsed] = React.useState(170_000);
      return <ContextUsage used={used} total={200_000} onCompact={() => setUsed(24_000)} />;
    }
    render(<Compactable />);
    const trigger = screen.getByRole('button', { name: /Context usage/ });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('button', { name: 'Compact conversation' }));
    expect(screen.queryByRole('button', { name: 'Compact conversation' })).toBeNull();
    expect(trigger).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Saved 146k tokens');
  });

  it('keeps the compact button busy while the promise is pending', async () => {
    let finish: () => void = () => {};
    const onCompact = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    render(
      <ContextUsage
        used={170_000}
        total={200_000}
        onCompact={onCompact}
        labels={{ compact: 'Compact', compacting: 'Compacting the conversation' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Context usage/ }));
    const compact = await screen.findByRole('button', { name: 'Compact' });
    await userEvent.click(compact);
    await userEvent.click(compact);
    expect(onCompact).toHaveBeenCalledTimes(1);
    expect(compact).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Compacting the conversation');
    await act(async () => {
      finish();
    });
    expect(compact).not.toHaveAttribute('aria-busy');
  });

  it('closes after the pointer leaves the ring and the details', async () => {
    jest.useFakeTimers();
    try {
      render(<ContextUsage used={1000} total={200_000} ariaLabel="Context" />);
      const trigger = screen.getByRole('button', { name: 'Context: <1%' });
      fireEvent.mouseEnter(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      fireEvent.mouseLeave(trigger);
      act(() => {
        jest.advanceTimersByTime(200);
      });
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    } finally {
      jest.useRealTimers();
    }
  });

  it('keeps two segments with the same label apart', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(
        <ContextUsage
          used={20_000}
          total={200_000}
          segments={[
            { label: 'Files', value: 8000 },
            { label: 'Files', value: 12_000 },
          ]}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: /Context usage/ }));
      expect(await screen.findAllByText('Files')).toHaveLength(2);
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });
});
