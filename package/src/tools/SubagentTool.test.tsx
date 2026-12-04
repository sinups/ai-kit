import React from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { ChatLabelsProvider } from '../labels/chat-labels';
import { SubagentTool } from './SubagentTool';

const done = {
  type: 'tool-Agent',
  toolCallId: 'a1',
  state: 'output-available' as const,
  input: { description: 'Explore the repository' },
  output: 'ok',
};

const read = (id: string) => ({
  type: 'tool-Read',
  toolCallId: id,
  state: 'output-available' as const,
  input: { file_path: `src/${id}.ts` },
});

describe('tools/SubagentTool', () => {
  it('uses the English labels by default', () => {
    render(<SubagentTool part={done} nestedTools={[read('a')]} chatStatus="ready" />);
    expect(screen.getByText('Completed Subagent')).toBeInTheDocument();
  });

  it('takes the row labels from labels', () => {
    render(
      <SubagentTool
        part={done}
        nestedTools={[read('a')]}
        chatStatus="ready"
        labels={{ completed: 'Subagent fertig' }}
      />
    );
    expect(screen.getByText('Subagent fertig')).toBeInTheDocument();
  });

  it('reads labels.subagentTool from ChatLabelsProvider under its own labels', () => {
    const { unmount } = render(
      <ChatLabelsProvider labels={{ subagentTool: { completed: 'Субагент готов' } }}>
        <SubagentTool part={done} nestedTools={[read('a')]} chatStatus="ready" />
      </ChatLabelsProvider>
    );
    expect(screen.getByText('Субагент готов')).toBeInTheDocument();
    unmount();
    render(
      <ChatLabelsProvider labels={{ subagentTool: { completed: 'Субагент готов' } }}>
        <SubagentTool
          part={done}
          nestedTools={[read('a')]}
          chatStatus="ready"
          labels={{ completed: 'Subagent fertig' }}
        />
      </ChatLabelsProvider>
    );
    expect(screen.getByText('Subagent fertig')).toBeInTheDocument();
  });

  it('labels an interrupted run with labels.interrupted', () => {
    render(
      <SubagentTool
        part={{ ...done, state: 'input-available' as const, output: undefined }}
        chatStatus="ready"
        labels={{ interrupted: 'Abgebrochen' }}
      />
    );
    expect(screen.getByText('Abgebrochen')).toBeInTheDocument();
  });

  it('keeps the newest nested tool in view while a long run streams', () => {
    const scrollHeight = jest
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockReturnValue(480);
    const tools = ['a', 'b', 'c', 'd', 'e', 'f'].map(read);
    const { container } = render(
      <SubagentTool
        part={{ ...done, state: 'input-available' as const, output: undefined }}
        nestedTools={tools}
        chatStatus="streaming"
      />
    );
    const list = container.querySelector('[data-stream]') as HTMLElement;
    expect(list.scrollTop).toBe(480);
    scrollHeight.mockRestore();
  });

  it('stops following new calls once the person scrolls the list up', () => {
    const scrollHeight = jest
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockReturnValue(480);
    const clientHeight = jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockReturnValue(200);
    const running = { ...done, state: 'input-available' as const, output: undefined };
    const tools = ['a', 'b', 'c', 'd', 'e', 'f'].map(read);
    const { container, rerender } = render(
      <SubagentTool part={running} nestedTools={tools} chatStatus="streaming" />
    );
    const list = container.querySelector('[data-stream]') as HTMLElement;
    list.scrollTop = 40;
    fireEvent.scroll(list);
    rerender(
      <>
        <SubagentTool part={running} nestedTools={[...tools, read('g')]} chatStatus="streaming" />
      </>
    );
    expect(list.scrollTop).toBe(40);
    list.scrollTop = 280;
    fireEvent.scroll(list);
    rerender(
      <>
        <SubagentTool
          part={running}
          nestedTools={[...tools, read('g'), read('h')]}
          chatStatus="streaming"
        />
      </>
    );
    expect(container.querySelector('[data-stream]')).toBe(list);
    expect(list.scrollTop).toBe(480);
    scrollHeight.mockRestore();
    clientHeight.mockRestore();
  });

  it('lists a nested MCP or custom tool by its readable name', () => {
    render(
      <SubagentTool
        part={done}
        nestedTools={[
          { type: 'tool-mcp__github__list_issues', toolCallId: 'm1', state: 'output-available' },
          { type: 'tool-Deploy', toolCallId: 'd1', state: 'output-error' },
        ]}
        chatStatus="ready"
        defaultOpen
      />
    );
    expect(screen.getByText(/list issues/i)).toBeInTheDocument();
    expect(screen.getByText('Deploy').closest('[data-error]')).not.toBeNull();
  });

  it('names the newest custom call in the row while the run streams', () => {
    render(
      <SubagentTool
        part={{ ...done, state: 'input-available' as const }}
        nestedTools={[{ type: 'tool-Deploy', toolCallId: 'd1', state: 'input-available' }]}
        chatStatus="streaming"
      />
    );
    expect(screen.getAllByText('Deploy').length).toBeGreaterThan(0);
    expect(screen.queryByText('Explore the repository')).toBeNull();
  });
});
