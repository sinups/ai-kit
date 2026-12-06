import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { ContextBreakdown } from './ContextBreakdown';
import { ContextUsage } from './ContextUsage';
import type { ContextBreakdownGroup } from './context-breakdown';
import { CONTEXT_GROUPS, CONTEXT_SUGGESTIONS } from './fixtures';

const FILES: ContextBreakdownGroup[] = [
  { id: 'system', label: 'System prompt', tokens: 4_000 },
  {
    id: 'files',
    label: 'Files',
    items: [
      { id: 'billing', label: 'billing.ts', tokens: 21_000 },
      { id: 'notes', label: 'meeting-notes.md', tokens: 15_000 },
    ],
  },
  { id: 'conversation', label: 'Conversation', tokens: 108_000 },
];

describe('ContextUsage/ContextBreakdown', () => {
  it('writes every token count with formatTokens', () => {
    render(
      <ContextBreakdown
        groups={FILES}
        total={200_000}
        formatTokens={(tokens) => `${(tokens / 1000).toFixed(1)}K`}
      />
    );
    expect(screen.getByText('148.0K / 200.0K tokens · 74%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Files/ })).toHaveTextContent('36.0K');
    expect(screen.getByText('108.0K')).toBeInTheDocument();
  });

  it('summarizes groups and expands a group into items', async () => {
    const user = userEvent.setup({ delay: null });
    render(<ContextBreakdown groups={CONTEXT_GROUPS} total={200_000} />);

    expect(screen.getByText('140k / 200k tokens · 70%')).toBeInTheDocument();
    const mcp = screen.getByRole('button', { name: /MCP tools/ });
    expect(mcp).toHaveTextContent('26.9k');
    expect(screen.queryByRole('button', { name: /System/ })).not.toBeInTheDocument();
    expect(screen.getByText('System')).toBeInTheDocument();

    await user.click(mcp);
    expect(mcp).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByText(/unused this week/)).toHaveLength(3);
    const labels = screen
      .getAllByText(/^(git|issues|postgres|errors)$/)
      .map((node) => node.textContent?.split(' · ')[0]);
    expect(labels).toEqual(['git', 'issues', 'postgres', 'errors']);
  });

  it('orders suggestions by severity and runs their actions', async () => {
    const user = userEvent.setup({ delay: null });
    const onReview = jest.fn();
    const suggestions = CONTEXT_SUGGESTIONS.map((suggestion) =>
      suggestion.action?.label === 'Review servers'
        ? { ...suggestion, action: { label: 'Review servers', onClick: onReview } }
        : suggestion
    );
    render(<ContextBreakdown groups={CONTEXT_GROUPS} total={200_000} suggestions={suggestions} />);

    const titles = Array.from(document.querySelectorAll('[data-severity]')).map((node) =>
      node.getAttribute('data-severity')
    );
    expect(titles).toEqual(['critical', 'warning', 'info']);
    expect(
      Array.from(document.querySelectorAll('[data-severity]')).map(
        (node) => node.textContent?.split(':')[0]
      )
    ).toEqual(['Critical', 'Warning', 'Info']);
    expect(screen.getByText('frees about 12.1k tokens')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Review servers' }));
    expect(onReview).toHaveBeenCalledTimes(1);
  });

  it('renders the breakdown inside the ContextUsage details', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <ContextUsage
        used={139_800}
        total={200_000}
        breakdown={CONTEXT_GROUPS}
        suggestions={CONTEXT_SUGGESTIONS}
      />
    );

    await user.click(screen.getByRole('button', { name: /Context usage/ }));
    expect(await screen.findByText('140k / 200k tokens · 70%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Memory files/ })).toBeInTheDocument();
    expect(screen.getByText('Disable 3 unused MCP servers')).toBeInTheDocument();
  });

  it('names the usage bar once and hides its sections from assistive tech', () => {
    render(<ContextBreakdown groups={CONTEXT_GROUPS} total={200_000} />);
    const bar = screen.getByRole('img', {
      name: 'Context usage by group: 140k / 200k tokens · 70%',
    });
    expect(within(bar).queryAllByRole('progressbar')).toHaveLength(0);
    expect(bar.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0);
  });

  it('collapses an open group on the second press and answers to the keyboard', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <ContextBreakdown groups={CONTEXT_GROUPS} total={200_000} defaultExpanded={['tools']} />
    );
    const tools = screen.getByRole('button', { name: /Tools/ });
    const panel = document.getElementById(tools.getAttribute('aria-controls')!)!;
    expect(tools).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('inert');

    act(() => tools.focus());
    await user.keyboard('{Enter}');
    expect(tools).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('inert');
    expect(panel).toHaveAttribute('aria-hidden', 'true');

    await user.keyboard(' ');
    expect(tools).toHaveAttribute('aria-expanded', 'true');
  });

  it('leaves the expansion to the parent when expanded is passed', async () => {
    const user = userEvent.setup({ delay: null });
    const onExpandedChange = jest.fn();
    render(
      <ContextBreakdown
        groups={CONTEXT_GROUPS}
        total={200_000}
        expanded={['tools']}
        onExpandedChange={onExpandedChange}
      />
    );
    await user.click(screen.getByRole('button', { name: /Memory files/ }));
    expect(onExpandedChange).toHaveBeenCalledWith(['tools', 'memory']);
    expect(screen.getByRole('button', { name: /Memory files/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('takes used and labels from props and hides descriptions in the compact variant', () => {
    render(
      <ContextBreakdown
        variant="compact"
        groups={CONTEXT_GROUPS}
        total={200_000}
        used={150_000}
        suggestions={CONTEXT_SUGGESTIONS}
        defaultExpanded={['mcpTools']}
        labels={{ summary: '{used} of {total}', suggestions: 'Free space' }}
      />
    );
    expect(screen.getByText('150k of 200k')).toBeInTheDocument();
    expect(screen.getByText('Free space')).toBeInTheDocument();
    expect(screen.queryByText(/unused this week/)).toBeNull();
    expect(screen.queryByText('Messages take most of the context window.')).toBeNull();
  });

  it('marks the level from the thresholds', () => {
    const { container, rerender } = render(
      <ContextBreakdown groups={FILES} total={200_000} used={100_000} />
    );
    expect(container.querySelector('[data-variant]')).toHaveAttribute('data-level', 'normal');
    rerender(<ContextBreakdown groups={FILES} total={200_000} used={170_000} />);
    expect(container.querySelector('[data-variant]')).toHaveAttribute('data-level', 'warning');
    rerender(<ContextBreakdown groups={FILES} total={200_000} used={170_000} warnAt={0.9} />);
    expect(container.querySelector('[data-variant]')).toHaveAttribute('data-level', 'normal');
    rerender(<ContextBreakdown groups={FILES} total={200_000} used={250_000} />);
    expect(container.querySelector('[data-variant]')).toHaveAttribute('data-level', 'danger');
    expect(screen.getAllByText('100%').length).toBeGreaterThan(0);
  });

  it('says that the context is empty when there are no groups', () => {
    render(<ContextBreakdown groups={[]} total={200_000} />);
    expect(screen.getByText('Nothing in the context yet')).toBeInTheDocument();
    expect(screen.getByText('0 / 200k tokens · 0%')).toBeInTheDocument();
  });

  it('shows the heading, the model and the footer action when they are passed', async () => {
    const user = userEvent.setup({ delay: null });
    const onNewChat = jest.fn();
    render(
      <ContextBreakdown
        groups={FILES}
        total={200_000}
        title="Context window"
        model="sonnet-4"
        action={{ label: 'New chat', onClick: onNewChat }}
      />
    );
    expect(screen.getByText('Context window')).toBeInTheDocument();
    expect(screen.getByText('sonnet-4')).toBeInTheDocument();
    expect(screen.getByText('52k left')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New chat' }));
    expect(onNewChat).toHaveBeenCalledTimes(1);
  });

  it('links a hovered or focused group to its cells, the large number and the footer', () => {
    const { container } = render(<ContextBreakdown groups={FILES} total={200_000} />);
    expect(container.querySelectorAll('[data-active]')).toHaveLength(0);

    fireEvent.mouseEnter(
      screen.getByRole('button', { name: /Files/ }).closest('[class*="group"]')!
    );
    expect(screen.getByText('Files · 18% of the window')).toBeInTheDocument();
    expect(screen.getAllByText('36k').length).toBeGreaterThan(1);
    expect(container.querySelector('[data-linked]')).not.toBeNull();
    expect(container.querySelectorAll('span[data-active]')).toHaveLength(39);

    fireEvent.mouseLeave(
      screen.getByRole('button', { name: /Files/ }).closest('[class*="group"]')!
    );
    expect(container.querySelector('[data-linked]')).toBeNull();

    act(() => screen.getByRole('button', { name: /Files/ }).focus());
    expect(screen.getByText('Files · 18% of the window')).toBeInTheDocument();
  });

  it('removes an item and keeps the focus on its group', async () => {
    const user = userEvent.setup({ delay: null });
    function Removable() {
      const [groups, setGroups] = useState(FILES);
      return (
        <ContextBreakdown
          groups={groups}
          total={200_000}
          defaultExpanded={['files']}
          onRemoveItem={(groupId, itemId) =>
            setGroups((current) =>
              current.map((group) =>
                group.id === groupId
                  ? { ...group, items: group.items?.filter((item) => item.id !== itemId) }
                  : group
              )
            )
          }
        />
      );
    }
    render(<Removable />);
    await user.click(screen.getByRole('button', { name: 'Remove billing.ts' }));
    expect(screen.queryByText('billing.ts')).toBeNull();
    expect(screen.getByRole('button', { name: /Files/ })).toHaveFocus();
    expect(screen.getByText('127k / 200k tokens · 64%')).toBeInTheDocument();
  });

  it('keeps a group action busy until its promise settles and announces what it freed', async () => {
    const user = userEvent.setup({ delay: null });
    let finish: () => void = () => {};
    function Compactable() {
      const [tokens, setTokens] = useState(108_000);
      const groups = FILES.map((group) =>
        group.id === 'conversation'
          ? {
              ...group,
              tokens,
              action: {
                label: 'Compact',
                onClick: () =>
                  new Promise<void>((resolve) => {
                    finish = () => {
                      setTokens(30_000);
                      resolve();
                    };
                  }),
              },
            }
          : group
      );
      return <ContextBreakdown groups={groups} total={200_000} />;
    }
    render(<Compactable />);
    const compact = screen.getByRole('button', { name: 'Compact' });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await user.click(compact);
    expect(compact).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Working…');

    await act(async () => {
      finish();
    });
    expect(compact).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('status')).toHaveTextContent('Saved 78k tokens');
  });

  it('shows what the action freed after it was started from the keyboard', async () => {
    const user = userEvent.setup({ delay: null });
    let finish: () => void = () => {};
    function Compactable() {
      const [tokens, setTokens] = useState(108_000);
      const groups = FILES.map((group) =>
        group.id === 'conversation'
          ? {
              ...group,
              tokens,
              action: {
                label: 'Compact',
                onClick: () =>
                  new Promise<void>((resolve) => {
                    finish = () => {
                      setTokens(30_000);
                      resolve();
                    };
                  }),
              },
            }
          : group
      );
      return <ContextBreakdown groups={groups} total={200_000} />;
    }
    const { container } = render(<Compactable />);
    const compact = screen.getByRole('button', { name: 'Compact' });

    act(() => compact.focus());
    expect(container.querySelector('[data-linked]')).not.toBeNull();

    await user.keyboard('{Enter}');
    await act(async () => {
      finish();
    });
    expect(container.querySelector('[data-linked]')).toBeNull();
    expect(screen.getAllByText('Saved 78k tokens')).toHaveLength(2);
  });

  it('keeps the token count next to an expandable group that has an action', () => {
    const groups = FILES.map((group) =>
      group.id === 'files' ? { ...group, action: { label: 'Clear', onClick: () => {} } } : group
    );
    render(<ContextBreakdown groups={groups} total={200_000} />);
    const files = screen.getByRole('button', { name: 'Files' });
    expect(files).toHaveAccessibleDescription('36k');
    expect(within(files).queryByRole('button')).toBeNull();
  });

  it('returns the focus to the group once its action settles and removes the button', async () => {
    const user = userEvent.setup({ delay: null });
    let finish: () => void = () => {};
    function Compactable() {
      const [done, setDone] = useState(false);
      const groups = FILES.map((group) =>
        group.id === 'files' || group.id === 'conversation'
          ? done
            ? group
            : {
                ...group,
                action: {
                  label: `Compact ${group.label}`,
                  onClick: () =>
                    new Promise<void>((resolve) => {
                      finish = () => {
                        setDone(true);
                        resolve();
                      };
                    }),
                },
              }
          : group
      );
      return <ContextBreakdown groups={groups} total={200_000} />;
    }
    const { container } = render(<Compactable />);

    await user.click(screen.getByRole('button', { name: 'Compact Files' }));
    await act(async () => {
      finish();
    });
    expect(screen.queryByRole('button', { name: /Compact/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Files/ })).toHaveFocus();
    expect(container.querySelector('[data-busy]')).toBeNull();
  });

  it('returns the focus to a group row without items once its action button goes away', async () => {
    const user = userEvent.setup({ delay: null });
    let finish: () => void = () => {};
    function Compactable() {
      const [done, setDone] = useState(false);
      const groups = FILES.map((group) =>
        group.id === 'conversation' && !done
          ? {
              ...group,
              action: {
                label: 'Compact',
                onClick: () =>
                  new Promise<void>((resolve) => {
                    finish = () => {
                      setDone(true);
                      resolve();
                    };
                  }),
              },
            }
          : group
      );
      return <ContextBreakdown groups={groups} total={200_000} />;
    }
    const { container } = render(<Compactable />);

    const compact = screen.getByRole('button', { name: 'Compact' });
    await user.click(compact);
    await user.unhover(compact);
    await act(async () => {
      finish();
    });
    expect(screen.queryByRole('button', { name: 'Compact' })).toBeNull();
    expect(document.activeElement).toHaveTextContent('Conversation');
    expect(document.activeElement).not.toBe(document.body);
    expect(container.querySelector('[data-linked]')).toBeNull();
    expect(container).not.toHaveTextContent('of the window');
    expect(container).toHaveTextContent('left');
  });
});
