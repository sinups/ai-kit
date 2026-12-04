import React from 'react';
import { render } from '@mantine-tests/core';
import { AgentAvatar } from './AgentAvatar';

describe('agents/AgentAvatar', () => {
  it('shows initials of the display name and marks the named size', () => {
    const { container } = render(
      <AgentAvatar agent={{ name: 'code-reviewer', displayName: 'Code reviewer' }} size="lg" />
    );
    const root = container.querySelector('.mantine-Avatar-root')!;
    expect(root).toHaveAttribute('data-ae-size', 'lg');
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).toHaveTextContent('CR');
  });

  it('prefers the icon and leaves numeric sizes unmarked', () => {
    const { container } = render(
      <AgentAvatar agent={{ name: 'docs-writer', icon: 'D' }} size={30} />
    );
    const root = container.querySelector('.mantine-Avatar-root')!;
    expect(root).not.toHaveAttribute('data-ae-size');
    expect(root).toHaveTextContent('D');
  });
});
