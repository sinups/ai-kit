import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { memoryPreview } from './memory-preview';
import { MemoryNotice } from './MemoryNotice';

describe('message-actions/MemoryNotice', () => {
  it('expands to the saved content and opens the memory', async () => {
    const onOpen = jest.fn();
    render(<MemoryNotice content="Use yarn, not npm" target="AGENTS.md" onOpen={onOpen} />);
    expect(screen.getByText('Saved to memory · AGENTS.md')).toBeInTheDocument();

    const toggle = screen.getByRole('button', { expanded: false });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpen).toHaveBeenCalled();
  });

  it('follows the controlled expanded state and reports toggles', async () => {
    const onExpandedChange = jest.fn();
    const { rerender } = render(
      <MemoryNotice content="Use yarn" expanded={false} onExpandedChange={onExpandedChange} />
    );
    const toggle = screen.getByRole('button', { expanded: false });

    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    rerender(<MemoryNotice content="Use yarn" expanded onExpandedChange={onExpandedChange} />);
    const opened = screen.getByRole('button', { expanded: true });
    await userEvent.click(opened);
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
  });

  it('switches to the removed state after undo', async () => {
    const onUndo = jest.fn();
    render(<MemoryNotice content="Prefers tabs" onUndo={onUndo} />);

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
    expect(await screen.findByText('Removed from memory')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  });

  it('shows the first line without inline markdown in the collapsed preview', () => {
    render(<MemoryNotice content={'- Use **yarn**, not `npm`\n\nSecond line'} />);
    expect(screen.getByText('Use yarn, not npm')).toBeInTheDocument();
  });

  it.each([
    ['## Run **yarn** tests', 'Run yarn tests'],
    ['> _Prefers_ tabs over ~~spaces~~', 'Prefers tabs over spaces'],
    ['1. See [the guide](https://example.com) and ![logo](a.png)', 'See the guide and logo'],
    ['- [x] Keep `snake_case` names', 'Keep snake_case names'],
    ['Multiply 2 * 3 * 4', 'Multiply 2 * 3 * 4'],
  ])('strips markdown from %j', (input, expected) => {
    expect(memoryPreview(input)).toBe(expected);
  });

  it('keeps the saved state and shows an alert when undo fails', async () => {
    const onUndo = jest.fn().mockRejectedValue(new Error('Memory file is read-only'));
    render(<MemoryNotice content="Prefers tabs" onUndo={onUndo} />);

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Memory file is read-only');
    expect(screen.getByText('Saved to memory')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
  });

  it('hides the folded saved text from assistive tech and focus', async () => {
    render(<MemoryNotice content="See [the guide](https://example.com)" />);
    const toggle = screen.getByRole('button', { expanded: false });
    const body = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    expect(body).toHaveAttribute('aria-hidden', 'true');
    expect(body).toHaveAttribute('inert');
    expect(screen.queryByRole('link', { name: 'the guide' })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(body).toHaveAttribute('aria-hidden', 'false');
    expect(body).not.toHaveAttribute('inert');
    expect(screen.getByRole('link', { name: 'the guide' })).toBeInTheDocument();
  });

  it('toggles the saved text with the keyboard and starts open on request', async () => {
    render(<MemoryNotice content="Use yarn" defaultExpanded />);
    const toggle = screen.getByRole('button', { expanded: true });
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument();
  });
});
