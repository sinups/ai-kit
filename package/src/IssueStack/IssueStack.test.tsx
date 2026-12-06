import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { IssueStack } from './IssueStack';
import type { IssueStackIssue } from './issue-stack';

const issues: IssueStackIssue[] = [
  {
    id: 'signup',
    title: 'Fix sign-up after the auth key rotation',
    text: 'New accounts failed to create sessions once the signing key rotated.',
    color: 'pink',
    ref: { kind: 'pr', label: 'web#412', href: 'https://example.com/pull/412' },
    time: '4 min ago',
    priority: 'high',
    users: 78,
    owner: { id: 'triage', name: 'Triage', color: 'blue', working: true },
  },
  {
    id: 'csv',
    title: 'Add CSV export to the billing page',
    ref: { kind: 'branch', label: 'feat/csv-export' },
    time: '18 min ago',
    priority: 'medium',
    diff: { additions: 214, deletions: 12 },
    owner: { id: 'coder', name: 'Coder', working: true },
  },
  {
    id: 'docs',
    title: 'API docs updated for v2.4',
    ref: { kind: 'merged', label: 'docs#405' },
    priority: 'low',
    users: 12_400,
    owner: { id: 'docs', name: 'Docs' },
  },
];

function front() {
  return screen.getAllByRole('group', { hidden: true }).find((card) => card.dataset.current)!;
}

describe('IssueStack', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('names the carousel and each slide, and hides the cards behind', () => {
    render(<IssueStack issues={issues} autoPlay={false} />);
    const region = screen.getByRole('region', { name: 'Issues' });
    expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    expect(region).toHaveAttribute('tabindex', '0');
    const card = front();
    expect(card).toHaveAttribute('aria-label', '1 of 3: Fix sign-up after the auth key rotation');
    expect(card).toHaveAttribute('aria-roledescription', 'slide');
    const behind = screen.getAllByRole('group', { hidden: true }).filter((item) => item !== card);
    for (const item of behind) {
      expect(item).toHaveAttribute('aria-hidden', 'true');
      expect(item).toHaveAttribute('inert');
    }
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
  });

  it('shows the kind, the ref, priority, users and the agent on it', () => {
    render(<IssueStack issues={issues} autoPlay={false} />);
    const card = within(front());
    const link = card.getByRole('link', { name: 'Pull request web#412' });
    expect(link).toHaveAttribute('href', 'https://example.com/pull/412');
    expect(card.getByText('High').closest('[data-priority]')).toHaveAttribute(
      'title',
      'Priority: High'
    );
    expect(card.getByText('78 users affected')).toBeInTheDocument();
    expect(card.getByText('Triage is on it')).toBeInTheDocument();
    expect(card.getByText('4 min ago')).toBeInTheDocument();
  });

  it('shortens big counts, spells out the change and names an idle agent alone', () => {
    render(<IssueStack issues={issues} autoPlay={false} defaultCurrentId="docs" />);
    const card = within(front());
    expect(card.getByText('12.4K')).toBeInTheDocument();
    expect(card.queryByText('Docs is on it')).toBeNull();
    expect(card.getByText('Docs')).toBeInTheDocument();
    expect(card.getByTitle('Merged docs#405')).toBeInTheDocument();

    render(<IssueStack issues={issues} autoPlay={false} defaultCurrentId="csv" />);
    expect(screen.getAllByText('214 lines added, 12 removed').length).toBeGreaterThan(0);
  });

  it('goes on with the arrows, Home and End, and announces the new issue', async () => {
    const onCurrentChange = jest.fn();
    render(<IssueStack issues={issues} autoPlay={false} onCurrentChange={onCurrentChange} />);
    const region = screen.getByRole('region', { name: 'Issues' });
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(onCurrentChange).toHaveBeenLastCalledWith('csv', issues[1], 1);
    expect(front()).toHaveAttribute('aria-label', '2 of 3: Add CSV export to the billing page');
    expect(screen.getByRole('status')).toHaveTextContent(
      '2 of 3: Add CSV export to the billing page'
    );
    fireEvent.keyDown(region, { key: 'End' });
    expect(onCurrentChange).toHaveBeenLastCalledWith('docs', issues[2], 2);
    fireEvent.keyDown(region, { key: 'ArrowDown' });
    expect(onCurrentChange).toHaveBeenLastCalledWith('signup', issues[0], 0);
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(onCurrentChange).toHaveBeenLastCalledWith('docs', issues[2], 2);
    fireEvent.keyDown(region, { key: 'Home' });
    expect(onCurrentChange).toHaveBeenLastCalledWith('signup', issues[0], 0);
  });

  it('wraps around with the Previous and Next buttons', async () => {
    render(<IssueStack issues={issues} autoPlay={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Previous issue' }));
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next issue' }));
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
  });

  it('moves the front card down and out on next and brings it back from below on previous', () => {
    render(<IssueStack issues={issues} autoPlay={false} />);
    const region = screen.getByRole('region', { name: 'Issues' });
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    const cards = screen.getAllByRole('group', { hidden: true });
    expect(cards[0]).toHaveAttribute('data-leave');
    expect(cards[0]).toHaveAttribute('data-pos', '2');
    expect(cards[1]).toHaveAttribute('data-pos', '0');
    const depth = (card: HTMLElement) => Number(card.style.zIndex);
    expect(depth(cards[0])).toBeLessThan(depth(cards[2]));
    expect(depth(cards[2])).toBeLessThan(depth(cards[1]));
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(cards[0]).toHaveAttribute('data-enter');
    expect(cards[0]).toHaveAttribute('data-current');
  });

  it('goes on by itself and pauses while focused', () => {
    jest.useFakeTimers();
    const onCurrentChange = jest.fn();
    render(<IssueStack issues={issues} interval={2000} onCurrentChange={onCurrentChange} />);
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(onCurrentChange).toHaveBeenLastCalledWith('csv', issues[1], 1);
    expect(screen.getByRole('status')).toHaveTextContent('');
    fireEvent.focus(screen.getByRole('region', { name: 'Issues' }));
    act(() => {
      jest.advanceTimersByTime(6000);
    });
    expect(onCurrentChange).toHaveBeenCalledTimes(1);
  });

  it('stays put without autoPlay and with a single issue', () => {
    jest.useFakeTimers();
    const onCurrentChange = jest.fn();
    const { rerender } = render(
      <IssueStack issues={issues} autoPlay={false} onCurrentChange={onCurrentChange} />
    );
    act(() => {
      jest.advanceTimersByTime(10_000);
    });
    rerender(<IssueStack issues={[issues[0]]} onCurrentChange={onCurrentChange} />);
    act(() => {
      jest.advanceTimersByTime(10_000);
    });
    expect(onCurrentChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Next issue' })).toBeNull();
  });

  it('follows a controlled current issue', () => {
    const onCurrentChange = jest.fn();
    const { rerender } = render(
      <IssueStack
        issues={issues}
        autoPlay={false}
        currentId="csv"
        onCurrentChange={onCurrentChange}
      />
    );
    expect(front()).toHaveAttribute('aria-label', '2 of 3: Add CSV export to the billing page');
    fireEvent.keyDown(screen.getByRole('region', { name: 'Issues' }), { key: 'ArrowRight' });
    expect(onCurrentChange).toHaveBeenLastCalledWith('docs', issues[2], 2);
    expect(front()).toHaveAttribute('aria-label', '2 of 3: Add CSV export to the billing page');
    rerender(<IssueStack issues={issues} autoPlay={false} currentId="docs" />);
    expect(front()).toHaveAttribute('aria-label', '3 of 3: API docs updated for v2.4');
  });

  it('puts the next issue above and the previous one below in the cycle', () => {
    render(<IssueStack issues={issues} variant="cycle" autoPlay={false} />);
    const cards = screen.getAllByRole('group', { hidden: true });
    expect(cards.map((card) => card.dataset.slot)).toEqual(['open', 'above', 'below']);
    fireEvent.keyDown(screen.getByRole('region', { name: 'Issues' }), { key: 'ArrowRight' });
    expect(cards.map((card) => card.dataset.slot)).toEqual(['below', 'open', 'above']);
  });

  it('moves the cycle by a click on the strip above or below', async () => {
    const onCurrentChange = jest.fn();
    render(
      <IssueStack
        issues={issues}
        variant="cycle"
        autoPlay={false}
        onCurrentChange={onCurrentChange}
      />
    );
    const next = screen.getByRole('button', { name: 'Next issue' });
    expect(next).toHaveAttribute('title', issues[1].title);
    await userEvent.click(next);
    expect(onCurrentChange).toHaveBeenLastCalledWith('csv', issues[1], 1);
    await userEvent.click(screen.getByRole('button', { name: 'Previous issue' }));
    expect(onCurrentChange).toHaveBeenLastCalledWith('signup', issues[0], 0);
  });

  it('keeps no strip below a cycle of two issues', () => {
    render(<IssueStack issues={issues.slice(0, 2)} variant="cycle" autoPlay={false} />);
    expect(screen.getByRole('region', { name: 'Issues' })).toHaveAttribute('data-pair');
    expect(screen.getByRole('button', { name: 'Next issue' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Previous issue' })).toBeNull();
  });

  it('goes on with a sideways swipe', () => {
    const onCurrentChange = jest.fn();
    render(<IssueStack issues={issues} autoPlay={false} onCurrentChange={onCurrentChange} />);
    const region = screen.getByRole('region', { name: 'Issues' });
    const pointer = (type: string, clientX: number, clientY: number) =>
      fireEvent(region, new MouseEvent(type, { bubbles: true, clientX, clientY }));
    pointer('pointerdown', 200, 10);
    pointer('pointerup', 120, 14);
    expect(onCurrentChange).toHaveBeenLastCalledWith('csv', issues[1], 1);
    pointer('pointerdown', 100, 10);
    pointer('pointerup', 180, 12);
    expect(onCurrentChange).toHaveBeenLastCalledWith('signup', issues[0], 0);
    pointer('pointerdown', 100, 10);
    pointer('pointerup', 110, 90);
    expect(onCurrentChange).toHaveBeenCalledTimes(2);
  });

  it('shows loading, error with Retry and an empty state', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<IssueStack issues={[]} loading />);
    expect(screen.getByRole('status', { name: 'Loading issues' })).toBeInTheDocument();
    rerender(<IssueStack issues={[]} error="The issue tracker did not answer" onRetry={onRetry} />);
    expect(screen.getByText('The issue tracker did not answer')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<IssueStack issues={[]} />);
    expect(screen.getByText('No issues')).toBeInTheDocument();
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('takes labels', () => {
    render(
      <IssueStack
        issues={issues}
        autoPlay={false}
        labels={{
          region: 'Problemas',
          count: (position, total) => `${position} de ${total}`,
          priority: { high: 'Alta' },
        }}
      />
    );
    expect(screen.getByRole('region', { name: 'Problemas' })).toBeInTheDocument();
    expect(screen.getByText('1 de 3')).toBeInTheDocument();
    expect(within(front()).getByText('Alta')).toBeInTheDocument();
  });

  it('draws the owner mark instead of the avatar initials when one is given', () => {
    const marked: IssueStackIssue[] = [
      {
        ...issues[0],
        owner: { name: 'Triage', working: true, mark: <svg data-testid="triage-mark" /> },
      },
    ];
    const { container, rerender } = render(<IssueStack issues={marked} autoPlay={false} />);
    const card = front();
    expect(within(card).getByText('Triage is on it')).toBeInTheDocument();
    expect(within(card).getByTestId('triage-mark').parentElement).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    expect(within(card).queryByText('TR')).toBeNull();

    rerender(<IssueStack issues={issues.slice(0, 1)} autoPlay={false} />);
    expect(container.querySelector('[data-testid="triage-mark"]')).toBeNull();
    expect(within(front()).getByText('TR')).toBeInTheDocument();
  });
});
