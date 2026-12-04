import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { MantineProvider } from '@mantine/core';
import { render, screen } from '@mantine-tests/core';
import { act, render as rtlRender } from '@testing-library/react';
import { AgentChat } from '../AgentChat/AgentChat';
import { ChatLabelsProvider } from '../labels/chat-labels';
import { quietPresentation } from '../quiet/quiet-presentation';
import type { ChatMessage, ToolPart } from '../types';
import { ThinkingTool, splitThoughtSteps } from './ThinkingTool';

const ru = {
  thinkingTool: { thinking: 'Думаю', thought: (duration: string) => `Думал ${duration}` },
  durationUnits: { seconds: ' с' },
};

function thinking(thought: string, state: ToolPart['state']): ToolPart {
  return { type: 'tool-Thinking', toolCallId: 'th1', state, input: { thought } };
}

// `render` of `@mantine-tests/core` remounts the tree on the first `rerender`, which would restart the clock.
function renderStable(ui: React.ReactElement) {
  return rtlRender(ui, {
    wrapper: ({ children }) => <MantineProvider env="test">{children}</MantineProvider>,
  });
}

describe('tools/ThinkingTool labels', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('counts the thought from its first render to the moment it is complete', () => {
    const { rerender } = renderStable(
      <ChatLabelsProvider labels={ru}>
        <ThinkingTool part={thinking('Сначала', 'input-streaming')} />
      </ChatLabelsProvider>
    );
    expect(screen.getByText('Думаю')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2500);
    });
    expect(screen.getByText('2 с')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1600);
    });
    rerender(
      <ChatLabelsProvider labels={ru}>
        <ThinkingTool part={thinking('Сначала **задачи**, потом сроки.', 'output-available')} />
      </ChatLabelsProvider>
    );
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('button', { name: 'Думал 4 с' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Думал 4 с');
  });

  it('takes the time of a thought restored from history from the host', () => {
    const restored: ToolPart = {
      ...thinking('Сначала задачи', 'output-available'),
      callProviderMetadata: { custom: { startedAt: 1_000 } },
      output: { duration_ms: 6_000 },
    };
    render(
      <ChatLabelsProvider labels={ru}>
        <ThinkingTool part={restored} />
      </ChatLabelsProvider>
    );
    expect(screen.getByText('Думал 6 с')).toBeInTheDocument();
  });

  it('reads the time of a thought whose text is its output from the metadata of the call', () => {
    const timed = (custom: Record<string, number>): ToolPart => ({
      type: 'tool-Thinking',
      toolCallId: `th-${Object.keys(custom).join('-')}`,
      state: 'output-available',
      output: 'Сначала задачи',
      callProviderMetadata: { custom },
    });
    const { unmount } = render(
      <ChatLabelsProvider labels={ru}>
        <ThinkingTool part={timed({ startedAt: 1_000, durationMs: 5_000 })} />
      </ChatLabelsProvider>
    );
    expect(screen.getByText('Думал 5 с')).toBeInTheDocument();
    unmount();

    render(
      <ChatLabelsProvider labels={ru}>
        <ThinkingTool part={timed({ startedAt: 1_000, endedAt: 8_000 })} />
      </ChatLabelsProvider>
    );
    expect(screen.getByText('Думал 7 с')).toBeInTheDocument();
  });

  it('keeps the measured time of a thought seen live over the report of the host', () => {
    const report = { output: { totalDurationMs: 60_000 } };
    const { rerender } = renderStable(
      <ChatLabelsProvider labels={ru}>
        <ThinkingTool part={{ ...thinking('Сначала', 'input-streaming'), ...report }} />
      </ChatLabelsProvider>
    );
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    rerender(
      <ChatLabelsProvider labels={ru}>
        <ThinkingTool part={{ ...thinking('Сначала', 'output-available'), ...report }} />
      </ChatLabelsProvider>
    );
    expect(screen.getByRole('button', { name: 'Думал 3 с' })).toBeInTheDocument();
  });

  it('keeps the English defaults and names no duration it has not seen', () => {
    render(<ThinkingTool part={thinking('Done', 'output-available')} />);
    expect(screen.getByText('Thought')).toBeInTheDocument();
  });

  it('renders the thought through the markdown of the kit', () => {
    const { container } = render(
      <ThinkingTool part={thinking('Сначала **задачи**', 'output-available')} defaultOpen />
    );
    expect(container.querySelector('strong')).toHaveTextContent('задачи');
  });

  it('takes the quiet look of a tool call in the quiet presentation', () => {
    jest.useRealTimers();
    const messages = [
      { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'Что просрочено?' }] },
      {
        id: 'a1',
        role: 'assistant',
        parts: [thinking('Посмотрю задачи с истёкшим сроком.', 'output-available')],
      },
    ] as ChatMessage[];
    const { container } = render(
      <AgentChat
        messages={messages}
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
        slots={{ InputBar: () => null }}
        presentation={quietPresentation}
        labels={{ ...ru, messageList: { toolRuns: { thought: 'думал' } } }}
      />
    );

    expect(screen.getByText('Думал')).toBeInTheDocument();
    expect(container.querySelector('.quiet')).not.toBeNull();
  });
});

describe('tools/ThinkingTool steps', () => {
  it('splits the reasoning into steps at blank lines and keeps code fences whole', () => {
    expect(
      splitThoughtSteps(
        'First look at tasks.\n\n```ts\nconst a = 1;\n\nconst b = 2;\n```\n\nThen dates.'
      )
    ).toEqual(['First look at tasks.', '```ts\nconst a = 1;\n\nconst b = 2;\n```', 'Then dates.']);
  });

  it('keeps a loose list in one step so its numbering survives', () => {
    expect(
      splitThoughtSteps('Plan:\n\n1. Read the file\n\n2. Patch it\n\n   with care\n\nDone.')
    ).toEqual(['Plan:', '1. Read the file\n\n2. Patch it\n\n   with care', 'Done.']);
    const { container } = render(
      <ThinkingTool
        part={thinking('1. Read the file\n\n2. Patch it', 'output-available')}
        defaultOpen
      />
    );
    expect(container.querySelectorAll('ol ol')).toHaveLength(1);
    expect(container.querySelectorAll('ol ol > li')).toHaveLength(2);
  });

  it('resolves a reference link whose definition sits in another paragraph', () => {
    expect(
      splitThoughtSteps('See [the docs][ref].\n\nThen compare.\n\n[ref]: https://example.com')
    ).toEqual(['See [the docs][ref].\n\n[ref]: https://example.com', 'Then compare.']);
    render(
      <ThinkingTool
        part={thinking('See [the docs][ref].\n\n[ref]: https://example.com', 'output-available')}
        defaultOpen
      />
    );
    expect(screen.getByRole('link', { name: 'the docs' })).toHaveAttribute(
      'href',
      'https://example.com'
    );
  });

  it('colors every step through one token, so the bold lead is never lighter than its text', () => {
    const css = readFileSync(join(__dirname, 'ThinkingTool.module.css'), 'utf8');
    expect(css).toMatch(
      /\.log \.steps \.text \{\s*--ae-markdown-text-color: var\(--ae-thinking-tool-step-color, var\(--ae-fg-muted\)\);/
    );
    expect(css).toMatch(/& strong \{\s*color: inherit;/);
    expect(css).not.toMatch(/\.steps\[data-live\] \.text/);
  });

  it('shows each step on the timeline and marks the last one while thinking', () => {
    const { container } = render(
      <ThinkingTool
        part={{
          type: 'tool-Thinking',
          toolCallId: 'th-steps',
          state: 'input-streaming',
          input: { thought: 'Read the plan.\n\nCompare the dates.' },
        }}
        defaultOpen
      />
    );
    const steps = container.querySelectorAll('li');
    expect(steps).toHaveLength(2);
    expect(steps[1]).toHaveAttribute('data-active');
    expect(steps[0]).not.toHaveAttribute('data-active');
    expect(container.querySelector('[data-part="thinking-mark"]')).toHaveAttribute('data-active');
  });
});
