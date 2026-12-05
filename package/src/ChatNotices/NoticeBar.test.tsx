import React from 'react';
import { act, fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { NoticeBar } from './NoticeBar';

describe('ChatNotices/NoticeBar', () => {
  it('announces only the text, not the buttons', () => {
    render(
      <NoticeBar
        title="Welcome back."
        description="Keep going?"
        actions={[{ label: 'Continue', onClick: () => {} }]}
      />
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Welcome back. Keep going?');
    expect(status).not.toHaveTextContent('Continue');
  });

  it('marks the kind of each action and keeps duplicate labels apart', () => {
    render(
      <NoticeBar
        title="Spend"
        actions={[
          { label: 'Open', onClick: () => {}, kind: 'primary' },
          { label: 'Open', onClick: () => {} },
          { label: 'Later', onClick: () => {}, kind: 'muted' },
        ]}
      />
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveAttribute('data-primary');
    expect(buttons[1]).not.toHaveAttribute('data-primary');
    expect(buttons[2]).toHaveAttribute('data-muted');
    fireEvent.pointerEnter(buttons[0]);
    expect(buttons[0]).not.toHaveAttribute('title');
  });

  it('shows the whole label as a title only when it is cut', () => {
    render(
      <NoticeBar title="Back" actions={[{ label: 'A very long label', onClick: () => {} }]} />
    );
    const button = screen.getByRole('button', { name: 'A very long label' });
    const text = button.lastElementChild as HTMLElement;
    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 200 });
    Object.defineProperty(text, 'clientWidth', { configurable: true, value: 80 });
    fireEvent.focus(button);
    expect(button).toHaveAttribute('title', 'A very long label');
    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 80 });
    fireEvent.pointerEnter(button);
    expect(button).not.toHaveAttribute('title');
  });

  it('marks a failure notice with its tone', () => {
    const { container } = render(<NoticeBar title="Lost" tone="danger" />);
    expect(container.querySelector('[data-tone="danger"]')).not.toBeNull();
  });

  it('closes with the close button and with Escape inside it', async () => {
    const user = userEvent.setup({ delay: null });
    const onClose = jest.fn();
    render(
      <NoticeBar
        title="Lost"
        actions={[{ label: 'Retry', onClick: () => {} }]}
        onClose={onClose}
        labels={{ close: 'Hide' }}
      />
    );
    await user.click(screen.getByRole('button', { name: 'Hide' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    screen.getByRole('button', { name: 'Retry' }).focus();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('ignores Escape when there is nothing to close', () => {
    render(<NoticeBar title="Read only" actions={[{ label: 'Ok', onClick: () => {} }]} />);
    const button = screen.getByRole('button', { name: 'Ok' });
    const event = fireEvent.keyDown(button, { key: 'Escape' });
    expect(event).toBe(true);
  });

  it('keeps a button busy while its promise runs and ignores repeated presses', async () => {
    const user = userEvent.setup({ delay: null });
    let resolve: () => void = () => {};
    const onContinue = jest.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        })
    );
    const onOther = jest.fn();
    render(
      <NoticeBar
        title="Back"
        actions={[
          { label: 'Continue', onClick: onContinue, kind: 'primary' },
          { label: 'Other', onClick: onOther },
        ]}
      />
    );
    const button = screen.getByRole('button', { name: 'Continue' });
    await user.click(button);
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('data-pending');
    await user.click(button);
    expect(button).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Other' }));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onOther).not.toHaveBeenCalled();

    await act(async () => {
      resolve();
    });
    expect(button).not.toHaveAttribute('aria-busy');
    expect(button).not.toHaveAttribute('aria-disabled');
  });

  it('runs a promise action once when it is pressed twice before React renders again', () => {
    const onClick = jest.fn(() => new Promise<void>(() => {}));
    render(<NoticeBar title="Back" actions={[{ label: 'Go', onClick }]} />);
    const button = screen.getByRole('button', { name: 'Go' });
    act(() => {
      fireEvent.click(button);
      fireEvent.click(button);
    });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('frees the buttons when the promise fails', async () => {
    const user = userEvent.setup({ delay: null });
    let reject: () => void = () => {};
    const onClick = jest.fn(
      () =>
        new Promise<void>((_, fail) => {
          reject = () => fail(new Error('no'));
        })
    );
    render(<NoticeBar title="Back" actions={[{ label: 'Go', onClick }]} />);
    const button = screen.getByRole('button', { name: 'Go' });
    await user.click(button);
    await act(async () => {
      reject();
    });
    expect(button).not.toHaveAttribute('aria-disabled');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('passes className and style to the root', () => {
    const { container } = render(
      <NoticeBar title="Styled" className="custom" style={{ marginTop: 4 }} />
    );
    const root = container.querySelector('.custom');
    expect(root).not.toBeNull();
    expect(root).toHaveStyle({ marginTop: '4px' });
  });
});
