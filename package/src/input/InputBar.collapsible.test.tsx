import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { InputBar } from './InputBar';

const noop = () => {};

function field() {
  return document.querySelector('[data-drag-over], [role="presentation"]') as HTMLElement;
}

describe('input/InputBar collapsible', () => {
  it('stands as one line until it is focused', async () => {
    render(<InputBar collapsible status="ready" onSend={noop} onStop={noop} />);
    expect(field()).toHaveAttribute('data-collapsed');

    await userEvent.click(screen.getByRole('textbox'));
    expect(field()).not.toHaveAttribute('data-collapsed');
  });

  it('stays unfolded while anything is typed and folds back when it is empty', async () => {
    render(
      <>
        <button type="button">Elsewhere</button>
        <InputBar collapsible status="ready" onSend={noop} onStop={noop} />
      </>
    );
    const textbox = screen.getByRole('textbox');

    await userEvent.type(textbox, 'Five seats');
    await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(field()).not.toHaveAttribute('data-collapsed');

    await userEvent.clear(textbox);
    await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(field()).toHaveAttribute('data-collapsed');
  });

  it('tells the host that it unfolded, once', async () => {
    const onExpand = jest.fn();
    render(<InputBar collapsible onExpand={onExpand} status="ready" onSend={noop} onStop={noop} />);

    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.type(screen.getByRole('textbox'), 'a');
    expect(onExpand).toHaveBeenCalledTimes(1);
  });

  it('keeps the folded toolbar away from the keyboard', async () => {
    render(<InputBar collapsible onAttach={() => {}} status="ready" onSend={noop} onStop={noop} />);

    const toolbar = document.querySelector('[inert]');
    expect(toolbar).toBeInTheDocument();
    expect(toolbar).toContainElement(screen.getByRole('button', { name: /attach/i }));

    await userEvent.click(screen.getByRole('textbox'));
    expect(document.querySelector('[inert]')).toBeNull();
  });

  it('takes the button of the collapsed line from the host', () => {
    render(
      <InputBar
        collapsible
        collapsedAction={<button type="button">Speak</button>}
        status="ready"
        onSend={noop}
        onStop={noop}
      />
    );
    expect(screen.getByRole('button', { name: 'Speak' })).toBeInTheDocument();
  });

  it('names the button of the collapsed line like Send while files upload, and does not send', async () => {
    const onSend = jest.fn();
    render(
      <InputBar
        collapsible
        value="Summarize the report"
        onChange={noop}
        attachedFiles={[{ id: 'f1', filename: 'report.pdf', status: 'uploading' }]}
        status="ready"
        onSend={onSend}
        onStop={noop}
      />
    );
    const button = screen.getByRole('button', { name: 'Wait for uploads to finish' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button);
    expect(onSend).not.toHaveBeenCalled();
  });

  it('keeps the button of an empty collapsed line enabled: it focuses the field', async () => {
    render(<InputBar collapsible status="ready" onSend={noop} onStop={noop} />);
    const button = screen.getByRole('button', { name: 'Send' });
    expect(button).not.toHaveAttribute('aria-disabled');
    await userEvent.click(button);
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('keeps the full composer when the host does not ask for the line', () => {
    render(<InputBar status="ready" onSend={noop} onStop={noop} />);
    expect(field()).not.toHaveAttribute('data-collapsed');
  });
});
