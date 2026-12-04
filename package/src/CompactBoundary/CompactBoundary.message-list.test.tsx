import React from 'react';
import { MantineProvider } from '@mantine/core';
import { render as rtlRender, screen } from '@testing-library/react';
import { MessageList } from '../MessageList/MessageList';
import type { ChatMessage } from '../types';

function render(ui: React.ReactElement) {
  return rtlRender(ui, {
    wrapper: ({ children }) => <MantineProvider env="test">{children}</MantineProvider>,
  });
}

describe('CompactBoundary in MessageList', () => {
  it('renders a divider for a compaction part, also inside a system message', () => {
    const messages: ChatMessage[] = [
      { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'Continue' }] },
      {
        id: 's1',
        role: 'system',
        parts: [
          {
            type: 'compaction',
            summary: 'Kept the upload client decisions',
            tokensBefore: 182_400,
            tokensAfter: 12_300,
            direction: 'up-to',
          },
        ],
      },
    ];
    const { container } = render(<MessageList messages={messages} status="ready" />);
    const boundary = container.querySelector('[data-compact-boundary]');
    expect(boundary).not.toBeNull();
    expect(boundary).toHaveAttribute('data-direction', 'up-to');
    expect(
      screen.getByRole('button', { name: /Summarized up to here.*182k → 12\.3k tokens/ })
    ).toHaveAttribute('aria-expanded', 'false');
  });
});
