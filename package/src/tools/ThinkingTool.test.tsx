import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { useState } from 'react';
import { MantineProvider } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ToolPart } from '../types';
import type { StepState, ToolCallStep } from '../types/timeline';
import { ThinkingCollapsed, ThinkingTool } from './ThinkingTool';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider env="test">{children}</MantineProvider>
);

function part(thought: string, state: ToolPart['state'] = 'output-available'): ToolPart {
  return { type: 'tool-Thinking', toolCallId: 'think-test', state, input: { thought } };
}

const THREE_STEPS = 'Read the request.\n\nCheck the calendar.\n\nWrite the answer.';

describe('tools/ThinkingTool row', () => {
  it('opens and closes the steps with Enter and Space and reports it through aria-expanded', async () => {
    const user = userEvent.setup();
    render(<ThinkingTool part={part(THREE_STEPS)} />, { wrapper });
    const row = screen.getByRole('button', { name: 'Thought' });
    expect(row).toHaveAttribute('aria-expanded', 'false');

    row.focus();
    await user.keyboard('{Enter}');
    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Check the calendar.')).toBeVisible();

    await user.keyboard(' ');
    expect(row).toHaveAttribute('aria-expanded', 'false');
    expect(row).toHaveFocus();
  });

  it('starts open with defaultOpen', () => {
    render(<ThinkingTool part={part(THREE_STEPS)} defaultOpen />, { wrapper });
    expect(screen.getByRole('button', { name: 'Thought' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('follows expanded and calls onToggleExpand in the controlled mode', async () => {
    const user = userEvent.setup();
    const toggles: boolean[] = [];
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <ThinkingTool
          part={part(THREE_STEPS)}
          expanded={open}
          onToggleExpand={() => {
            toggles.push(!open);
            setOpen((value) => !value);
          }}
        />
      );
    }
    render(<Controlled />, { wrapper });
    const row = screen.getByRole('button', { name: 'Thought' });
    await user.click(row);
    expect(toggles).toEqual([true]);
    expect(row).toHaveAttribute('aria-expanded', 'true');

    render(<ThinkingTool part={part('Fixed.')} expanded onToggleExpand={() => {}} />, {
      wrapper,
    });
    const fixed = screen.getAllByRole('button', { name: 'Thought' })[1];
    await user.click(fixed);
    expect(fixed).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows a plain row without a button while there is no text yet', () => {
    const { container } = render(<ThinkingTool part={part('', 'input-streaming')} />, {
      wrapper,
    });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Thinking')).toBeInTheDocument();
    expect(container.querySelector('ol')).toBeNull();
  });

  it('keeps one paragraph off the timeline', () => {
    const { container } = render(<ThinkingTool part={part('Only one thought.')} defaultOpen />, {
      wrapper,
    });
    expect(container.querySelector('[data-single]')).not.toBeNull();
    expect(container.querySelectorAll('li')).toHaveLength(1);
  });

  it('closes an unfinished bold lead of the step that is still being written', () => {
    const { container } = render(
      <ThinkingTool
        part={part('**Reading the request.** Done.\n\n**Checking the', 'input-streaming')}
        defaultOpen
      />,
      { wrapper }
    );
    const steps = container.querySelectorAll('li');
    expect(steps[1]).toHaveAttribute('data-active');
    expect(steps[1].textContent).not.toContain('*');
    expect(steps[1].querySelector('strong')).toHaveTextContent('Checking the');
  });
});

describe('tools/ThinkingCollapsed timeline step', () => {
  const step: ToolCallStep = {
    id: 'think-step',
    type: 'tool-call',
    toolName: 'Thinking',
    toolDetail: '',
    duration: 1200,
    thoughtContent: THREE_STEPS,
  };

  function Driven({ initial }: { initial: StepState }) {
    const [state, setState] = useState<StepState>(initial);
    return (
      <ThinkingCollapsed
        step={step}
        state={state}
        onComplete={() => setState('complete')}
        duration={state === 'complete' ? '1s' : ''}
        defaultOpen
      />
    );
  }

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('calls onComplete once the step duration elapses and announces the finished label', () => {
    render(<Driven initial="animating" />, { wrapper });
    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(screen.getByText('Thinking')).toBeInTheDocument();
    expect(document.querySelector('[data-part="thinking-mark"]')).toHaveAttribute('data-active');

    act(() => {
      jest.advanceTimersByTime(1300);
    });
    act(() => {
      jest.advanceTimersByTime(700);
    });
    expect(screen.getByRole('button', { name: 'Thought for 1s' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Thought for 1s');
    const mark = document.querySelector('[data-part="thinking-mark"]');
    expect(mark).not.toHaveAttribute('data-active');
    expect(mark).toHaveAttribute('data-settled');
  });

  it('stays silent and does not settle the mark for a thought that was already complete', () => {
    render(<Driven initial="complete" />, { wrapper });
    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(document.querySelector('[data-part="thinking-mark"]')).not.toHaveAttribute(
      'data-settled'
    );
  });

  it('closes the opened steps with a finished line that screen readers skip', () => {
    render(<Driven initial="complete" />, { wrapper });
    const finished = document.querySelector('[data-part="thinking-finished"]');
    expect(finished).toHaveTextContent('Finished thinking');
    expect(finished).toHaveAttribute('aria-hidden', 'true');
  });

  it('keeps the finished line outside the scrolled steps, so a long thought still ends on it', () => {
    render(<Driven initial="complete" />, { wrapper });
    const finished = document.querySelector('[data-part="thinking-finished"]')!;
    const viewport = document.querySelector('ol')!.closest('[data-offset-scrollbars]');
    expect(viewport).toHaveAttribute('data-offset-scrollbars', 'present');
    expect(viewport!.contains(finished)).toBe(false);
  });
});

describe('tools/ThinkingTool styles', () => {
  const css = readFileSync(join(__dirname, 'ThinkingTool.module.css'), 'utf8');

  it('shows the finished line only where a look turns it on', () => {
    expect(css).toMatch(/display: var\(--ae-thinking-tool-finished-display, none\);/);
    expect(css).toMatch(/\.log\[data-live\] \.finished \{\s*display: none;/);
  });

  it('moves one thing at a time: the mark twinkles, the newest dot stands still', () => {
    expect(css).not.toMatch(/thinking-dot-pulse/);
    expect(css).not.toMatch(/\blinear\b/);
    expect(css).toMatch(/thinking-mark-twinkle 1\.2s var\(--ae-ease\) infinite/);
  });

  it('keeps the timeline static and one paragraph under the mark unless a look sets them', () => {
    expect(css).toMatch(/thinking-line-draw var\(--ae-thinking-tool-line-draw-duration, 0ms\)/);
    expect(css).toMatch(
      /\.log\[data-single\] \.step \{\s*padding-inline-start: var\(--ae-thinking-tool-single-indent, 0\);/
    );
  });

  it('stops every movement for prefers-reduced-motion', () => {
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(reduced).toMatch(/\.root \.mark\[data-settled\] rect/);
    expect(reduced).toMatch(/\.step::before/);
  });
});

describe('tools/ThinkingTool sources', () => {
  const sources = [
    { title: 'Slack – #team-offsite', href: 'https://slack.com' },
    { title: 'X – @lisbonguide' },
    { title: 'Notion – Offsite plan' },
    { title: 'Wikipedia – Lisbon' },
    { title: 'Booking – Alfama' },
    { title: 'Google Flights' },
  ];

  it('shows a Searched step with chips and a +N more chip past maxSources', async () => {
    const user = userEvent.setup();
    render(<ThinkingTool part={part(THREE_STEPS)} sources={sources} maxSources={4} defaultOpen />, {
      wrapper,
    });
    expect(screen.getByText('Searched')).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Sources' });
    expect(screen.getByRole('link', { name: 'Slack – #team-offsite' })).toHaveAttribute(
      'target',
      '_blank'
    );
    expect(screen.queryByText('Booking – Alfama')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '+2 more' }));
    expect(screen.getByText('Booking – Alfama')).toBeInTheDocument();
    expect(screen.getByText('Google Flights')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /more/ })).not.toBeInTheDocument();
    expect(list.querySelectorAll('li')).toHaveLength(6);
  });

  it('reads sources from part.input.sources and opens even without reasoning text', () => {
    render(
      <ThinkingTool
        part={{
          type: 'tool-Thinking',
          toolCallId: 'think-sources',
          state: 'input-streaming',
          input: {
            thought: '',
            sources: ['wikipedia.org', { title: 'Docs', url: 'https://x.dev' }, 3],
          },
        }}
        defaultOpen
      />,
      { wrapper }
    );
    expect(screen.getByRole('button', { name: 'Thinking' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByText('wikipedia.org')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', 'https://x.dev');
  });

  it('takes the Searched and more labels from labels', () => {
    render(
      <ThinkingTool
        part={part(THREE_STEPS)}
        sources={sources}
        maxSources={1}
        labels={{ searched: 'Gesucht', moreSources: (count) => `+${count} weitere` }}
        defaultOpen
      />,
      { wrapper }
    );
    expect(screen.getByText('Gesucht')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+5 weitere' })).toBeInTheDocument();
  });

  it('renders no sources step without sources', () => {
    render(<ThinkingTool part={part(THREE_STEPS)} defaultOpen />, { wrapper });
    expect(screen.queryByText('Searched')).not.toBeInTheDocument();
  });
});
