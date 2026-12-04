import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, waitFor } from '@testing-library/react';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

function deferred() {
  let resolve: () => void = () => {};
  let reject: (error: unknown) => void = () => {};
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function renderDialog(props: Partial<ConfirmDialogProps> = {}) {
  const onClose = props.onClose ?? jest.fn();
  const element = (overrides: Partial<ConfirmDialogProps> = {}) => (
    <ConfirmDialog
      opened
      title="Delete rule"
      message="Bash(npm run test:*) will be removed."
      onConfirm={() => {}}
      {...props}
      onClose={onClose}
      {...overrides}
    />
  );
  const view = render(element());
  return {
    ...view,
    onClose,
    rerenderWith: (overrides: Partial<ConfirmDialogProps>) =>
      view.rerender(<>{element(overrides)}</>),
  };
}

describe('primitives/ConfirmDialog', () => {
  it('confirms, shows pending and closes after the promise resolves', async () => {
    const request = deferred();
    const onConfirm = jest.fn(() => request.promise);
    const { onClose } = renderDialog({ danger: true, labels: { confirm: 'Delete' }, onConfirm });

    expect(await screen.findByText('Bash(npm run test:*) will be removed.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute('data-loading', 'true');
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(onClose).not.toHaveBeenCalled();

    request.resolve();
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('keeps the dialog open and shows a rejection', async () => {
    const { onClose } = renderDialog({
      title: 'Remove directory',
      message: undefined,
      onConfirm: () => Promise.reject(new Error('Permission denied')),
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Permission denied')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('falls back to labels.error when the rejection has no message', async () => {
    renderDialog({
      onConfirm: () => Promise.reject(new Error('')),
      labels: { error: 'Could not delete' },
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Could not delete')).toBeInTheDocument();
  });

  it('closes after a synchronous onConfirm and shows a synchronous throw', async () => {
    const { onClose } = renderDialog({ onConfirm: () => {} });
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));

    const throwing = renderDialog({
      onConfirm: () => {
        throw new Error('Locked');
      },
    });
    const confirms = await screen.findAllByRole('button', { name: 'Confirm' });
    await userEvent.click(confirms[confirms.length - 1]);
    expect(await screen.findByText('Locked')).toBeInTheDocument();
    expect(throwing.onClose).not.toHaveBeenCalled();
  });

  it('gives the initial focus to Cancel with danger and to the confirm button without it', async () => {
    const danger = renderDialog({ danger: true, labels: { confirm: 'Delete' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus());
    danger.unmount();

    renderDialog({ labels: { confirm: 'Move' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Move' })).toHaveFocus());
  });

  it('names the close button and disables it while the action runs', async () => {
    const request = deferred();
    renderDialog({ onConfirm: () => request.promise, labels: { close: 'Dismiss' } });
    const close = await screen.findByRole('button', { name: 'Dismiss' });
    expect(close).toBeEnabled();

    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(close).toBeDisabled();
    await act(async () => request.resolve());
  });

  it('keeps focus inside the dialog while pending and returns it to the confirm button after an error', async () => {
    const request = deferred();
    renderDialog({ onConfirm: () => request.promise });
    const confirm = await screen.findByRole('button', { name: 'Confirm' });
    await waitFor(() => expect(confirm).toHaveFocus());

    await userEvent.keyboard('{Enter}');
    expect(confirm).toHaveAttribute('data-loading', 'true');
    expect(screen.getByRole('dialog')).toHaveFocus();

    await act(async () => request.reject(new Error('settings.json is read-only')));
    expect(await screen.findByText('settings.json is read-only')).toBeInTheDocument();
    await waitFor(() => expect(confirm).toHaveFocus());
  });

  it('ignores Escape while pending', async () => {
    const request = deferred();
    const { onClose } = renderDialog({ onConfirm: () => request.promise });
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));

    await userEvent.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => request.resolve());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('runs onConfirm once on a double click', async () => {
    const request = deferred();
    const onConfirm = jest.fn(() => request.promise);
    renderDialog({ onConfirm });
    const confirm = await screen.findByRole('button', { name: 'Confirm' });
    await userEvent.dblClick(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await act(async () => request.resolve());
  });

  it('retries after an error and clears the previous message', async () => {
    const onConfirm = jest
      .fn<Promise<void>, []>()
      .mockRejectedValueOnce(new Error('Timed out'))
      .mockResolvedValueOnce(undefined);
    const { onClose } = renderDialog({ onConfirm });
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Timed out')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Timed out')).not.toBeInTheDocument();
  });

  it('clears the error when the dialog opens again', async () => {
    const view = renderDialog({ onConfirm: () => Promise.reject(new Error('Timed out')) });
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Timed out')).toBeInTheDocument();

    view.rerenderWith({ opened: false });
    view.rerenderWith({ opened: true });
    await waitFor(() => expect(screen.queryByText('Timed out')).not.toBeInTheDocument());
  });

  it('does not call onClose again when the parent closed the dialog during the request', async () => {
    const request = deferred();
    const view = renderDialog({ onConfirm: () => request.promise });
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));

    view.rerenderWith({ opened: false });
    await act(async () => request.resolve());
    expect(view.onClose).not.toHaveBeenCalled();

    view.rerenderWith({ opened: true });
    expect(await screen.findByRole('button', { name: 'Confirm' })).not.toHaveAttribute(
      'data-loading'
    );
  });

  it('passes modalProps to the Mantine Modal', async () => {
    const { container } = renderDialog({ modalProps: { withinPortal: false } });
    await screen.findByRole('dialog');
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
  });
});
