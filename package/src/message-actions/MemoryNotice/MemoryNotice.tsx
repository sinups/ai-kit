import React, { memo, useId, useState } from 'react';
import { Box, Button, Group, Stack, Text, UnstyledButton } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconBookmark, IconChevronRight } from '@tabler/icons-react';
import { Markdown } from '../../Markdown/Markdown';
import { usePendingActions } from '../../hooks/use-pending-actions';
import { memoryPreview } from './memory-preview';
import classes from './MemoryNotice.module.css';

export interface MemoryNoticeLabels {
  saved: string;
  undone: string;
  open: string;
  undo: string;
  error: string;
}

export const DEFAULT_MEMORY_NOTICE_LABELS: MemoryNoticeLabels = {
  saved: 'Saved to memory',
  undone: 'Removed from memory',
  open: 'Open',
  undo: 'Undo',
  error: 'Could not undo',
};

export interface MemoryNoticeProps {
  /** What was remembered, rendered as Markdown when expanded */
  content: string;
  /** Where the memory was saved, for example `AGENTS.md` */
  target?: string;
  /** Adds an open button, for example to show the memory file */
  onOpen?: () => void;
  /** Adds an undo button that removes the memory; the notice switches to the removed state when the promise resolves */
  onUndo?: () => void | Promise<void>;
  /** Initial expanded state in uncontrolled mode, `false` by default */
  defaultExpanded?: boolean;
  /** Controlled expanded state */
  expanded?: boolean;
  /** Called when the person opens or closes the saved text */
  onExpandedChange?: (expanded: boolean) => void;
  /** Overrides of the default English labels */
  labels?: Partial<MemoryNoticeLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Feed row telling that the agent saved something to memory, expandable to the saved text */
export const MemoryNotice = memo(function MemoryNotice({
  content,
  target,
  onOpen,
  onUndo,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  labels: labelsProp,
  className,
  style,
}: MemoryNoticeProps) {
  const labels = { ...DEFAULT_MEMORY_NOTICE_LABELS, ...labelsProp };
  const [expanded, setExpanded] = useUncontrolled({
    value: expandedProp,
    defaultValue: defaultExpanded,
    finalValue: false,
    onChange: onExpandedChange,
  });
  const [undone, setUndone] = useState(false);
  const { isPending: actionPending, error, tryRun } = usePendingActions(labels.error);
  const title = undone ? labels.undone : labels.saved;
  const bodyId = useId();

  return (
    <Stack gap={4} className={className} style={style} data-undone={undone || undefined}>
      <Group gap="xs" wrap="nowrap">
        <UnstyledButton
          className={classes.toggle}
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded(!expanded)}
        >
          <Group gap={8} wrap="nowrap" miw={0} preventGrowOverflow={false}>
            <IconBookmark size={12} className={classes.icon} aria-hidden />
            <Text component="span" size="sm" fw={500} truncate="end" className={classes.title}>
              {target ? `${title} · ${target}` : title}
            </Text>
            <Text component="span" size="sm" c="dimmed" truncate="end" className={classes.preview}>
              {memoryPreview(content)}
            </Text>
            <IconChevronRight
              size={12}
              className={classes.chevron}
              data-open={expanded || undefined}
              aria-hidden
            />
          </Group>
        </UnstyledButton>
        {!undone && (onOpen || onUndo) && (
          <Group gap={2} wrap="nowrap">
            {onOpen && (
              <Button size="compact-xs" variant="subtle" color="gray" onClick={onOpen}>
                {labels.open}
              </Button>
            )}
            {onUndo && (
              <Button
                size="compact-xs"
                variant="subtle"
                color="gray"
                loading={actionPending()}
                onClick={async () => {
                  if (await tryRun('undo', onUndo, { exclusive: true })) {
                    setUndone(true);
                  }
                }}
              >
                {labels.undo}
              </Button>
            )}
          </Group>
        )}
      </Group>
      {error && (
        <Text size="xs" c="var(--ae-danger)" role="alert">
          {error}
        </Text>
      )}
      <Box
        id={bodyId}
        className={classes.disclosure}
        data-open={expanded || undefined}
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <Box className={classes.disclosureContent}>
          <Box className={classes.content}>
            <Markdown content={content} />
          </Box>
        </Box>
      </Box>
    </Stack>
  );
});

MemoryNotice.displayName = 'MemoryNotice';
