import React, { memo, useState } from 'react';
import { Alert, Button, Group, Paper, Stack, Text, Textarea, VisuallyHidden } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { ShortcutHint } from '../../primitives/ShortcutHint/ShortcutHint';
import { usePendingActions } from '../../hooks/use-pending-actions';
import { cx } from '../../utils/cx';
import classes from './EditMessageComposer.module.css';

export interface EditMessageComposerLabels {
  input: string;
  placeholder: string;
  save: string;
  cancel: string;
  hint: string;
  hintSend: string;
  error: string;
}

export const DEFAULT_EDIT_MESSAGE_COMPOSER_LABELS: EditMessageComposerLabels = {
  input: 'Edit message',
  placeholder: 'Edit your message',
  save: 'Save & resend',
  cancel: 'Cancel',
  hint: 'Enter to send, Shift+Enter for a new line, Esc to cancel',
  hintSend: 'to send',
  error: 'Could not resend the message',
};

export interface EditMessageComposerProps {
  /** Text the editor starts with, usually the original message */
  defaultValue: string;
  /** Saves and resends the edited text, trimmed; the composer stays open and shows a loader until the promise settles */
  onSubmit: (text: string) => void | Promise<void>;
  /** Leaves editing without saving */
  onCancel: () => void;
  /** Maximum number of rows before the editor scrolls, `10` by default */
  maxRows?: number;
  /** Shows the keyboard hint, `true` by default */
  withHint?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<EditMessageComposerLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Inline editor that replaces a user message: Enter resends, Escape cancels */
export const EditMessageComposer = memo(function EditMessageComposer({
  defaultValue,
  onSubmit,
  onCancel,
  maxRows = 10,
  withHint = true,
  labels: labelsProp,
  className,
  style,
}: EditMessageComposerProps) {
  const labels = { ...DEFAULT_EDIT_MESSAGE_COMPOSER_LABELS, ...labelsProp };
  const [value, setValue] = useState(defaultValue);
  const { isPending: actionPending, error, run } = usePendingActions(labels.error);
  const isPending = actionPending();
  const trimmed = value.trim();

  const submit = () => {
    if (!trimmed || isPending) {
      return;
    }
    run('save', () => onSubmit(trimmed), { exclusive: true });
  };

  return (
    <Paper withBorder radius="md" className={cx(classes.root, className)} style={style}>
      <Stack gap="xs">
        <Textarea
          aria-label={labels.input}
          placeholder={labels.placeholder}
          variant="unstyled"
          autosize
          minRows={1}
          maxRows={maxRows}
          autoFocus
          value={value}
          readOnly={isPending}
          onFocus={(event) => {
            const length = event.currentTarget.value.length;
            event.currentTarget.setSelectionRange(length, length);
          }}
          onChange={(event) => setValue(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              if (!isPending) {
                onCancel();
              }
              return;
            }
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
        />
        {error && (
          <Alert color="red" variant="light" p="xs" icon={<IconAlertCircle size={16} />}>
            {error}
          </Alert>
        )}
        <Group gap="xs" justify="space-between" wrap="nowrap">
          {withHint ? (
            <>
              <Text
                size="xs"
                c="dimmed"
                truncate="end"
                miw={0}
                className={cx(classes.hint, classes.hintText)}
              >
                {labels.hint}
              </Text>
              <Group
                gap={6}
                wrap="nowrap"
                miw={0}
                role="note"
                className={cx(classes.hint, classes.keys)}
              >
                <VisuallyHidden>{labels.hint}</VisuallyHidden>
                <ShortcutHint keys="enter" aria-hidden />
                <Text
                  component="span"
                  size="xs"
                  truncate="end"
                  aria-hidden
                  className={classes.keyLabel}
                >
                  {labels.hintSend}
                </Text>
              </Group>
            </>
          ) : (
            <span />
          )}
          <Group gap="xs" wrap="nowrap" className={classes.actions}>
            <Button
              size="xs"
              variant="subtle"
              color="gray"
              className={cx(classes.action, classes.secondary)}
              onClick={onCancel}
              disabled={isPending}
            >
              {labels.cancel}
            </Button>
            <Button
              size="xs"
              className={classes.action}
              onClick={submit}
              disabled={!trimmed}
              loading={isPending}
            >
              {labels.save}
            </Button>
          </Group>
        </Group>
      </Stack>
    </Paper>
  );
});

EditMessageComposer.displayName = 'EditMessageComposer';
