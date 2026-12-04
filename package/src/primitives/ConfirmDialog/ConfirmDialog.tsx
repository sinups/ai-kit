import React, { memo, useEffect, useRef, useState } from 'react';
import { Alert, Button, Group, Modal, Stack, Text, type ModalProps } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { OVERLAY_INNER_CLASS } from '../../styles/overlay';
import { getErrorMessage } from '../../utils/error-message';
import classes from './ConfirmDialog.module.css';

const DIALOG_TRANSITION: ModalProps['transitionProps'] = {
  transition: {
    in: { opacity: 1, transform: 'none' },
    out: {
      opacity: 0,
      transform:
        'translateY(var(--ae-confirm-dialog-enter-offset, 6px)) scale(var(--ae-confirm-dialog-enter-scale, 0.97))',
    },
    transitionProperty: 'opacity, transform',
  },
  duration: 240,
  exitDuration: 150,
  timingFunction: 'var(--ae-ease)',
};

const DANGER_LOADER_PROPS = {
  color: 'var(--ae-confirm-dialog-danger-color, var(--button-color))',
};

export interface ConfirmDialogLabels {
  /** Confirm button, `Confirm` by default */
  confirm: string;
  /** Cancel button, `Cancel` by default */
  cancel: string;
  /** Shown when `onConfirm` rejects without a message, `Something went wrong` by default */
  error: string;
  /** Accessible name of the close button in the header, `Close` by default */
  close: string;
}

export const DEFAULT_CONFIRM_DIALOG_LABELS: ConfirmDialogLabels = {
  confirm: 'Confirm',
  cancel: 'Cancel',
  error: 'Something went wrong',
  close: 'Close',
};

export type ConfirmDialogModalProps = Omit<
  ModalProps,
  'opened' | 'onClose' | 'children' | 'title' | 'classNames'
>;

export interface ConfirmDialogProps {
  /** Whether the dialog is open */
  opened: boolean;
  /** Dialog title, for example `Delete rule` */
  title: React.ReactNode;
  /** Explanation that names what is affected */
  message?: React.ReactNode;
  /** Colors the confirm button red for destructive actions */
  danger?: boolean;
  /** Called by the confirm button; the dialog closes when it settles and shows the rejection in an alert */
  onConfirm: () => void | Promise<void>;
  /** Called when the dialog is dismissed or the confirmed action succeeded */
  onClose: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<ConfirmDialogLabels>;
  /** Props of the Mantine `Modal`, for example `centered`, `size` or `withinPortal`; outside clicks and Escape stay ignored while the action runs */
  modalProps?: ConfirmDialogModalProps;
}

/** Small confirmation modal for destructive or irreversible actions, with a pending confirm button and an error alert */
export const ConfirmDialog = memo(function ConfirmDialog({
  opened,
  title,
  message,
  danger = false,
  onConfirm,
  onClose,
  labels: labelsProp,
  modalProps,
}: ConfirmDialogProps) {
  const labels = { ...DEFAULT_CONFIRM_DIALOG_LABELS, ...labelsProp };
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const runRef = useRef(0);
  const refocusRef = useRef(false);

  useEffect(() => {
    if (opened) {
      setFailure(null);
      return;
    }
    runRef.current += 1;
    refocusRef.current = false;
    setPending(false);
  }, [opened]);

  useEffect(() => {
    if (!pending && failure && refocusRef.current) {
      refocusRef.current = false;
      confirmRef.current?.focus({ preventScroll: true });
    }
  }, [pending, failure]);

  const handleClose = () => {
    if (!pending) {
      onClose();
    }
  };

  const holdFocus = () => {
    const dialog = confirmRef.current?.closest<HTMLElement>('[role="dialog"]');
    const active = confirmRef.current?.ownerDocument.activeElement;
    refocusRef.current = !!dialog && !!active && dialog.contains(active);
    if (refocusRef.current) {
      dialog?.focus({ preventScroll: true });
    }
  };

  const handleConfirm = async () => {
    if (pending) {
      return;
    }
    const run = runRef.current + 1;
    runRef.current = run;
    holdFocus();
    setFailure(null);
    setPending(true);
    try {
      await onConfirm();
      if (runRef.current !== run) {
        return;
      }
      refocusRef.current = false;
      setPending(false);
      onClose();
    } catch (error) {
      if (runRef.current !== run) {
        return;
      }
      setPending(false);
      setFailure(getErrorMessage(error, labels.error));
    }
  };

  return (
    <Modal
      size="sm"
      {...modalProps}
      opened={opened}
      onClose={handleClose}
      title={title}
      closeOnClickOutside={!pending && (modalProps?.closeOnClickOutside ?? true)}
      classNames={{
        inner: `${OVERLAY_INNER_CLASS} ${classes.inner}`,
        content: classes.content,
        header: classes.header,
        title: classes.title,
        close: classes.close,
        body: classes.body,
      }}
      closeButtonProps={{
        'aria-label': labels.close,
        ...modalProps?.closeButtonProps,
        disabled: pending || modalProps?.closeButtonProps?.disabled,
      }}
      overlayProps={{ color: 'var(--ae-scrim)', backgroundOpacity: 1, ...modalProps?.overlayProps }}
      transitionProps={{ ...DIALOG_TRANSITION, ...modalProps?.transitionProps }}
    >
      <Stack gap="var(--ae-confirm-dialog-gap, var(--mantine-spacing-md))">
        {message && (
          <Text size="sm" component="div" className={classes.message}>
            {message}
          </Text>
        )}
        {failure && (
          <Alert
            color="red"
            variant="light"
            icon={<IconAlertCircle size={16} />}
            classNames={{ body: classes.errorBody, message: classes.errorMessage }}
          >
            {failure}
          </Alert>
        )}
        <Group
          justify="flex-end"
          gap="var(--ae-confirm-dialog-actions-gap, var(--mantine-spacing-xs))"
          className={classes.actions}
        >
          <Button
            variant="default"
            size="sm"
            onClick={handleClose}
            disabled={pending}
            data-autofocus={danger || undefined}
            className={classes.action}
          >
            {labels.cancel}
          </Button>
          <Button
            ref={confirmRef}
            size="sm"
            color={danger ? 'red' : undefined}
            loading={pending}
            loaderProps={danger ? DANGER_LOADER_PROPS : undefined}
            aria-busy={pending || undefined}
            onClick={handleConfirm}
            data-autofocus={!danger || undefined}
            data-danger={danger || undefined}
            className={classes.action}
          >
            {labels.confirm}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
});

ConfirmDialog.displayName = 'ConfirmDialog';
